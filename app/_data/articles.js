import { headingId } from "../../lib/headings";

// 说明：注册表条目本身不含 `source` 字段；渲染时由 lib/content.js 的回退路径注入 `source: "mdx"`。


export const articles = [
  {
    slug: "reading-with-evidence",
    recordedAt: "2026-10-23",
    summary: "在一则假设的课堂练习中，一组学生读两遍材料，另一组读一遍后凭记忆写下要点。十分钟后，第二组得分更高。这条观察能支持哪些推断？文章用这个例子拆开原文证据、AI 解释和个人复述，再用隔天重述检查遗漏。",
    excerpt: "读完一篇论文，合上它以后还能讲清楚吗？问渠把阅读分成两条路径，一条只看原文证据，一条允许 AI 辅助解释。试着用自己的话复述一次，才知道哪些地方还需要回到原文。",
    title: "让 AI 阅读，回到原文证据",
    description: "从问渠的双轨阅读与复述诊断，看一段学习过程怎样形成闭环。",
    category: "产品思考",
    readingTime: "约 5 分钟",
    tags: [
      "AI",
      "问渠",
      "学习体验"
    ],
    keywords: [
      "阅读",
      "证据",
      "复习"
    ],
    evidence: [
      "https://github.com/lizhuofan-curry/wenqu"
    ]
  },
  {
    slug: "collaboration-from-time",
    recordedAt: "2026-10-23",
    summary: "三个人约组会，把各自空闲的半小时取交集就能找到候选时间。但如果少了一张课表，结果就可能误导全组。文章从一次手算出发，讨论缺失数据、任务验收和附件权限。",
    excerpt: "想约一次组会，大家常常要先把课表发到群里，再挨个比对时间。HenuBCI 从找出共同空闲开始，把会议之后的任务、成果和成员之间的联系也放在一起。",
    title: "协作，从找到共同空闲开始",
    description: "课表、任务与工作关系图，怎样共同服务一个实验室的日常。",
    category: "工程记录",
    readingTime: "约 5 分钟",
    tags: [
      "协作",
      "HenuBCI",
      "产品设计"
    ],
    keywords: [
      "课表",
      "任务",
      "实验室"
    ],
    evidence: [
      "https://github.com/lizhuofan-curry/lab-schedule"
    ]
  },
  {
    slug: "agents-through-experiments",
    recordedAt: "2026-10-23",
    summary: "从查询一本书所在的楼层开始，跟踪工具名、参数和返回值。一个可独立运行的 Python 示例演示查询成功、书号不存在、参数错误和工具未注册四种情况，并说明如何核对结果是否回到模型。",
    excerpt: "一次工具调用里，模型选择了什么工具，传了哪些参数，又拿到了什么结果？沿着 Hello Agents 的章节实验，把这些步骤拆开，看看一条消息怎样在模型和工具之间传递。",
    title: "理解 Agent，先让过程看得见",
    description: "从章节实验到工具调用，把学习拆成可运行、可观察的小步骤。",
    category: "学习笔记",
    readingTime: "约 6 分钟",
    tags: [
      "Agent",
      "Python",
      "实验"
    ],
    keywords: [
      "hello agents",
      "智能体",
      "学习"
    ],
    evidence: [
      "https://github.com/lizhuofan-curry/hello-agents-learning-lab"
    ]
  }
,
  {
    archived: true,
    slug: "read-traceback",
    recordedAt: "2026-08-27",
    summary: "矩阵相乘报错时，先沿调用栈找出触发错误的那一行。以线性层收到 128 个特征却期望 256 个为例，文章说明如何用一次前向传播缩小范围，再逐步恢复完整训练。",
    title: "把 Traceback 读成下一步",
    description: "先找到真正失败的一行，再把环境、输入和调用链逐层缩小。",
    tags: ["调试", "Python", "方法"],
    category: "调试方法",
    readingTime: "6 分钟",
    keywords: ["traceback", "报错", "复现", "debug"],
    evidence: ["https://github.com/lizhuofan-curry/LiuErDaRenPyTorch"],
    toc: ["报错不是最后一句话", "把问题分成三个层次", "用最小前向传播代替完整训练", "一次修改对应一个判断", "修复后重新读取最新 Traceback"].map((text) => ({ text, id: headingId(text) })),
  },
  {
    archived: true,
    slug: "inception-branches",
    recordedAt: "2026-08-27",
    summary: "Inception 的分支可以使用不同的卷积核。沿通道维拼接前，需要逐项核对批次和空间尺寸，再用各分支的通道总数检查下一层的输入。",
    title: "Inception：分支为什么能汇合",
    description: "从 torch.cat 出发，理解多尺度分支、空间尺寸和通道数。",
    tags: ["深度学习", "PyTorch", "Inception"],
    category: "结构笔记",
    readingTime: "6 分钟",
    keywords: ["torch.cat", "channels", "卷积", "分支"],
    evidence: ["https://github.com/lizhuofan-curry/LiuErDaRenPyTorch/tree/main/Chapter11_AdvancedCNN/CIFAR10_Three_CNN_Architectures"],
    toc: ["从汇合处往回看", "先写出每条路径的形状", "卷积核不同，空间尺寸仍要一致", "用最小输入验证结构", "这段实现能说明什么"].map((text) => ({ text, id: headingId(text) })),
  },
  {
    archived: true,
    slug: "resnet-identity",
    recordedAt: "2026-08-27",
    summary: "残差相加成功也可能掩盖尺寸错误。文中用一个单通道旁路被广播到 64 个通道的例子，说明何时需要投影，以及如何在相加前写断言。",
    title: "ResNet：identity 留下了什么",
    description: "用 out += identity 阅读残差连接，而不是把它当成性能承诺。",
    tags: ["深度学习", "PyTorch", "ResNet"],
    category: "结构笔记",
    readingTime: "6 分钟",
    keywords: ["residual", "identity", "残差", "投影"],
    evidence: ["https://github.com/lizhuofan-curry/LiuErDaRenPyTorch/tree/main/Chapter11_AdvancedCNN/CIFAR10_Three_CNN_Architectures"],
    toc: ["先找到那条没有绕路的路径", "相加比拼接多一个限制", "尺寸变化时需要投影", "用断言替代猜测", "结构理解与实验结论分开"].map((text) => ({ text, id: headingId(text) })),
  },
  {
    archived: true,
    slug: "validation-is-not-test",
    recordedAt: "2026-08-27",
    summary: "训练过程中用验证集挑选模型，会影响最终指标的解释。文章整理了记录数据划分、核对曲线、区分验证结果与独立测试结果的方法。",
    title: "验证集不是测试集",
    description: "让数据划分、训练曲线和文字结论各自守住证据边界。",
    tags: ["实验", "证据", "机器学习"],
    category: "实验方法",
    readingTime: "7 分钟",
    keywords: ["validation", "test", "metrics", "数据划分"],
    evidence: ["https://github.com/lizhuofan-curry/smart-image-treasure-hunt", "https://github.com/lizhuofan-curry/LiuErDaRenPyTorch/tree/main/Chapter11_AdvancedCNN/CIFAR10_Three_CNN_Architectures"],
    toc: ["名称决定结论边界", "先记录数据怎样被切分", "项目页面也要遵守同一规则", "图表至少回答四个问题", "结果表述要和证据一一对应"].map((text) => ({ text, id: headingId(text) })),
  },
];

export function getArticle(slug) {
  return articles.find((article) => article.slug === slug);
}

export const articleModules = {
  "reading-with-evidence": () => import("../articles/_content/reading-with-evidence.mdx"),
  "collaboration-from-time": () => import("../articles/_content/collaboration-from-time.mdx"),
  "agents-through-experiments": () => import("../articles/_content/agents-through-experiments.mdx"),

  "read-traceback": () => import("../articles/_content/read-traceback.mdx"),
  "inception-branches": () => import("../articles/_content/inception-branches.mdx"),
  "resnet-identity": () => import("../articles/_content/resnet-identity.mdx"),
  "validation-is-not-test": () => import("../articles/_content/validation-is-not-test.mdx"),
};
