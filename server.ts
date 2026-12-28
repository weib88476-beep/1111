import dotenv from "dotenv";
dotenv.config();

import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw Object.assign(new Error("未检测到服务端 AI 密钥配置，请前往 Settings > Secrets 检查 GEMINI_API_KEY。"), {
      status: 503,
      code: "MISSING_API_KEY",
    });
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function normalizeUpstreamError(err: unknown): { status: number; code: string; message: string } {
  const anyErr = err as { status?: number; code?: string | number; message?: string };
  const rawMessage = anyErr?.message || "AI 服务暂时不可用，请稍后再试。";
  const status = typeof anyErr?.status === "number" ? anyErr.status : 500;

  if (anyErr?.code === "MISSING_API_KEY") {
    return { status: 503, code: "MISSING_API_KEY", message: rawMessage };
  }
  if (status === 401 || status === 403 || rawMessage.includes("API_KEY_INVALID") || rawMessage.includes("PERMISSION_DENIED")) {
    return {
      status: 403,
      code: "API_KEY_ERROR",
      message: "AI 服务鉴权失败，请检查 Settings > Secrets 中的 GEMINI_API_KEY 配置。",
    };
  }
  if (status === 429 || rawMessage.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      code: "RATE_LIMIT",
      message: "当前 AI 调用频率或额度已达上限，请稍后再试或切换至本地知识库模式。",
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 500,
    code: "UPSTREAM_ERROR",
    message: rawMessage,
  };
}

const MODE_LABELS: Record<string, string> = {
  geo: "地质探索（聚焦喀斯特成因、沉积形态、水动力与洞穴保护）",
  view: "景观探索（聚焦观察视角、光线构图、洞内拍照与动线亮点）",
  culture: "梅山文化（聚焦湘中傩仪、山歌、地方民俗，严格区分民俗传说与确凿史实）",
  family: "亲子研学（语言生动活泼、善用生活比喻、引导观察互动与保护洞穴）",
};

const STYLE_LABELS: Record<string, string> = {
  parent: "亲子讲法：通俗温暖、短句清晰、适合家长和小朋友一起听，可给出 1 个小观察问题。",
  youth: "青年讲法：凝练准确、有地质/人文洞察力、适合研学和深度游览。",
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "12mb" }));

  // AI Vision Analysis Route
  app.post("/api/ai/vision", async (req, res) => {
    try {
      const { imageBase64, mimeType, note, role } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        note?: string;
        role?: string;
      };

      if (!imageBase64 || typeof imageBase64 !== "string") {
        res.status(400).json({ error: "请先选择或拍摄需要识别的图片。", code: "INVALID_INPUT" });
        return;
      }

      const cleanBase64 = imageBase64.includes(",") ? imageBase64.split(",")[1] : imageBase64;
      const safeMime =
        typeof mimeType === "string" && ["image/jpeg", "image/png", "image/webp"].includes(mimeType)
          ? mimeType
          : "image/jpeg";

      const ai = getGeminiClient();
      const styleHint =
        role === "youth"
          ? "讲解语言采用青年研学视角，专业准确、结构清晰。"
          : "讲解语言采用亲子通俗视角，形象易懂并包含适合孩子的观察提示。";

      const userPrompt = [
        "请从喀斯特溶洞地质学与文化科普视角识别这张图片中的景观或岩石形态。",
        note ? `游客补充说明：${String(note).slice(0, 200)}` : "",
        styleHint,
        "如果图片并非溶洞或岩石景观，请如实说明实际看到的画面，并尽量给出与自然地质或观察方法相关的友善提醒，不要编造不存在的溶洞测年数据。",
      ]
        .filter(Boolean)
        .join("\n");

      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        system_instruction:
          "你是湖南新化梅山龙宫「洞见龙宫」智慧探索平台的 AI 地质识景助手。严守内容边界：只讲通用喀斯特科学原理与客观形态特征，不编造具体景点的精确测年数值；如涉及梅山民俗，须明确标注为民俗背景。输出严格遵循 JSON 结构。",
        input: [
          {
            type: "image",
            mime_type: safeMime,
            data: cleanBase64,
          },
          {
            type: "text",
            text: userPrompt,
          },
        ],
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              formationName: { type: "string", description: "识别出的主要形态名称，如钟乳石、石笋、石幔、边石坝、卷曲石等；若非溶洞则如实写出物体名称。" },
              category: { type: "string", description: "分类标签，例如 沉积形态 / 流水沉积 / 洞穴文化 / 非溶洞画面。" },
              isCaveFeature: { type: "boolean", description: "画面主体是否属于溶洞或岩溶地貌特征。" },
              confidenceNote: { type: "string", description: "简短说明识别把握度与画面光线影响。" },
              observation: { type: "string", description: "你在画面中观察到的具体纹理、轮廓、颜色或光线特征。" },
              geology: { type: "string", description: "通用喀斯特成因科普解析（100-180字）。" },
              cultureLink: { type: "string", description: "可选的梅山文化或游览联想，须标注为文化背景或观察联想。" },
              careTip: { type: "string", description: "洞内观赏与保护提示（如不触摸、关闪光灯、注意脚下）。" },
              followUpQuestion: { type: "string", description: "给游客的一个现场观察思考问题。" },
              relatedSpotCodes: {
                type: "array",
                items: { type: "string" },
                description: "最相关的梅山龙宫探索牌编号，仅从 MG-A01..MG-F02 中选择 0-2 个。",
              },
            },
            required: [
              "formationName",
              "category",
              "isCaveFeature",
              "confidenceNote",
              "observation",
              "geology",
              "cultureLink",
              "careTip",
              "followUpQuestion",
              "relatedSpotCodes",
            ],
          },
        },
        generation_config: { thinking_level: "low" },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: "AI 未返回有效识别结果，请重试。", code: "EMPTY_RESPONSE" });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json({
        source: "gemini-live",
        model: "gemini-helium",
        result: parsed,
      });
    } catch (err) {
      const normalized = normalizeUpstreamError(err);
      res.status(normalized.status).json({
        error: normalized.message,
        code: normalized.code,
      });
    }
  });

  // AI Chat Assistant Route
  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { message, mode, style, spotContext, history } = req.body as {
        message?: string;
        mode?: string;
        style?: string;
        spotContext?: {
          id?: string;
          name?: string;
          areaName?: string;
          intro?: string;
          geo?: string;
          culture?: string;
        } | null;
        history?: Array<{ role: "user" | "assistant"; text: string }>;
      };

      const trimmedMessage = typeof message === "string" ? message.trim() : "";
      if (!trimmedMessage) {
        res.status(400).json({ error: "请输入想了解的问题。", code: "INVALID_INPUT" });
        return;
      }

      const ai = getGeminiClient();
      const modeDesc = MODE_LABELS[mode || "geo"] || MODE_LABELS.geo;
      const styleDesc = STYLE_LABELS[style || "parent"] || STYLE_LABELS.parent;

      const contextLines: string[] = [];
      if (spotContext && spotContext.id && spotContext.name) {
        contextLines.push(`当前关联探索点：${spotContext.id} · ${spotContext.name}（${spotContext.areaName || "梅山龙宫"}）`);
        if (spotContext.intro) contextLines.push(`点位简介：${spotContext.intro}`);
        if (spotContext.geo) contextLines.push(`地质知识参考：${spotContext.geo}`);
        if (spotContext.culture) contextLines.push(`文化背景参考：${spotContext.culture}`);
      }

      const systemInstruction = [
        "你是湖南新化梅山龙宫景区「洞见龙宫」的专属 AI 探索助手。",
        `当前讲解模式：${modeDesc}`,
        `当前讲解风格：${styleDesc}`,
        ...contextLines,
        "严谨原则：1) 地质科普基于通用喀斯特科学，不虚构本景点的精确测年或未核实数据；2) 涉及梅山文化、傩仪、山歌或进洞习俗时，清晰区分「民俗背景」与「民间传说」，不作为史实陈述；3) 回答简洁清晰，控制在 120-260 字，自然分段，不要使用多余的 markdown 标题或代码符号；4) 末尾可简短给出一句现场观察建议或后续提问方向。",
      ].join("\n");

      const recentHistory = Array.isArray(history) ? history.slice(-6) : [];
      const historySummary = recentHistory
        .filter((item) => item && typeof item.text === "string" && item.text.trim())
        .map((item) => `${item.role === "user" ? "游客" : "助手"}：${item.text.trim().slice(0, 400)}`)
        .join("\n");

      const promptInput = historySummary
        ? `最近对话上下文：\n${historySummary}\n\n游客最新提问：${trimmedMessage.slice(0, 800)}`
        : trimmedMessage.slice(0, 800);

      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        system_instruction: systemInstruction,
        input: promptInput,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              answer: { type: "string", description: "直接面向游客的回答正文，清晰温和，可适度换行。" },
              contentType: { type: "string", description: "内容类型标签，仅选其一：科学 / 景观 / 民俗 / 传说 / 亲子 / 综合。" },
              sourceNote: { type: "string", description: "简短标注知识依据与边界说明，例如 实时 AI · 通用喀斯特科普。" },
              followUps: {
                type: "array",
                items: { type: "string" },
                description: "推荐的 2-3 个简短追问问题（每个不超过 16 个字）。",
              },
            },
            required: ["answer", "contentType", "sourceNote", "followUps"],
          },
        },
        generation_config: { thinking_level: "low" },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: "AI 助手暂未生成回复，请重试。", code: "EMPTY_RESPONSE" });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json({
        source: "gemini-live",
        model: "gemini-helium",
        answer: parsed.answer,
        contentType: parsed.contentType || "综合",
        sourceNote: parsed.sourceNote || "实时 AI · 通用科普参考",
        followUps: Array.isArray(parsed.followUps) ? parsed.followUps.slice(0, 3) : [],
      });
    } catch (err) {
      const normalized = normalizeUpstreamError(err);
      res.status(normalized.status).json({
        error: normalized.message,
        code: normalized.code,
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Dongjian Longgong server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
