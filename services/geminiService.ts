import { GoogleGenAI } from "@google/genai";
import { Product, Order, Dealer } from "../types";

const getAIClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateBusinessInsight = async (
  products: Product[],
  orders: Order[],
  dealers: Dealer[] = []
): Promise<string> => {
  try {
    const ai = getAIClient();
    const currentMonth = new Date().getMonth() + 1;

    // Simplify data for token efficiency
    const inventorySummary = products.map(p => ({
      name: p.name,
      category: p.category,
      stock: p.stock,
      status: p.stock < p.minStockThreshold ? '缺货' : '充足'
    }));

    const recentOrders = orders.slice(0, 20).map(o => {
      const dealer = dealers.find(d => d.id === o.dealerId);
      return {
        date: o.date.split('T')[0],
        type: o.type,
        client: dealer ? dealer.storeName : '散客/未知',
        total: o.totalAmount,
        items: o.items.map(i => `${i.productName} (x${i.quantity})`).join(', ')
      };
    });

    const prompt = `
      你是一个专业的农业种子行业进销存分析师。请根据库存、销售和经销商数据提供简明扼要的中文报告。
      
      **行业背景知识**：
      1. 当前月份：${currentMonth}月。
      2. **小麦种子**：销售旺季通常在 8月-10月（秋播）。
      3. **玉米种子**：销售旺季通常在 3月-5月（春播）。
      
      **分析要求**：
      1. 结合当前月份和季节性特点，分析库存是否合理。
      2. 识别急需补货的商品。
      3. 分析近期销售趋势，特别是主要经销商（客户）的进货情况。
      
      数据：
      库存: ${JSON.stringify(inventorySummary)}
      近期订单: ${JSON.stringify(recentOrders)}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "无法生成分析报告。";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "AI 分析服务暂时不可用，请检查网络设置或 API 密钥。";
  }
};

export const askAssistant = async (
  query: string,
  products: Product[],
  orders: Order[],
  dealers: Dealer[] = []
) => {
  const ai = getAIClient();
  const currentMonth = new Date().getMonth() + 1;
  
  const contextData = {
    currentMonth: `${currentMonth}月`,
    seasonInfo: "小麦旺季8-10月，玉米旺季3-5月",
    inventory: products.map(p => ({ name: p.name, stock: p.stock, price: p.price, category: p.category })),
    dealers: dealers.map(d => ({ name: d.storeName, owner: d.ownerName, location: d.location, mainWheat: d.mainWheatVarieties, mainCorn: d.mainCornVarieties })),
    recentSales: orders.filter(o => o.type === 'OUT').slice(0, 10).map(o => {
       const dealer = dealers.find(d => d.id === o.dealerId);
       return {
         date: o.date.split('T')[0],
         client: dealer ? dealer.storeName : '散客',
         total: o.totalAmount,
         items: o.items
       };
    })
  };

  const prompt = `
    System: You are "AgriSeed Assistant", a helpful AI for a seed inventory system.
    Context Data: ${JSON.stringify(contextData)}
    User Query: ${query}
    
    Instructions:
    1. Answer based on the Context Data.
    2. Be aware of seasonality and Dealer info.
    3. Respond in Chinese (Simplified).
    4. Keep it professional.
  `;

  return ai.models.generateContentStream({
    model: 'gemini-2.5-flash',
    contents: prompt,
  });
};