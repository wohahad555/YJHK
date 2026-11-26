export const news = [
  {
    id: 1,
    title: '2026年成人高考报名时间公布：8月25日起网上填报',
    category: '报考指南',
    summary: '各省教育考试院陆续发布公告，本文整理报名流程、材料清单与常见审核驳回原因。',
    date: '2026-08-12',
    views: '2.4 万',
    author: '优进好课编辑部',
    gradient: 'linear-gradient(135deg, #1b3a5c, #2e5d8c)'
  },
  {
    id: 2,
    title: '电工证复审新规解读：有效期、继续教育与换证要求',
    category: '政策解读',
    summary: '证件到期前 3 个月可申请复审，逾期未复审将影响上岗，附办理材料与流程说明。',
    date: '2026-08-05',
    views: '1.8 万',
    author: '优进好课编辑部',
    gradient: 'linear-gradient(135deg, #16324f, #27537d)'
  },
  {
    id: 3,
    title: '优进好课平台 8 月新增 12 家合作机构，覆盖 5 个新城市',
    category: '平台动态',
    summary: '本月平台持续拓展合作网络，新增机构涵盖学历教育、职业资格与技能培训三大方向。',
    date: '2026-08-10',
    views: '9863',
    author: '优进好课运营',
    gradient: 'linear-gradient(135deg, #22456b, #356994)'
  },
  {
    id: 4,
    title: '职业教育法修订后，非学历培训市场迎来哪些新机会',
    category: '行业新闻',
    summary: '政策鼓励社会力量参与职业教育，技能培训与证书培训需求持续上升。',
    date: '2026-08-02',
    views: '1.2 万',
    author: '优进好课编辑部',
    gradient: 'linear-gradient(135deg, #142c45, #264c73)'
  },
  {
    id: 5,
    title: '自考本科常见误区：选专业、报机构、拿证周期一次说清',
    category: '报考指南',
    summary: '不少学员因信息不对称走弯路。本文梳理自考路径选择、学习规划与机构甄别要点。',
    date: '2026-07-28',
    views: '1.5 万',
    author: '优进好课编辑部',
    gradient: 'linear-gradient(135deg, #1a3554, #2f5f8e)'
  },
  {
    id: 6,
    title: '教师资格证笔试报名开启：科目搭配与备考时间表建议',
    category: '报考指南',
    summary: '笔试报名窗口有限，合理安排科目与复习节奏是通关关键。附分学段备考建议。',
    date: '2026-07-22',
    views: '2.1 万',
    author: '优进好课编辑部',
    gradient: 'linear-gradient(135deg, #18324c, #2c5682)'
  },
  {
    id: 7,
    title: '国家开放大学秋季招生要点：入学条件、学习方式与毕业要求',
    category: '政策解读',
    summary: '国开以在职学习见长，本文说明报名条件、网课学习安排以及毕业论文与学位要求。',
    date: '2026-07-18',
    views: '8740',
    author: '优进好课编辑部',
    gradient: 'linear-gradient(135deg, #152f48, #285780)'
  },
  {
    id: 8,
    title: '平台学员咨询报告：学历提升仍是第一需求，职业资格紧随其后',
    category: '平台动态',
    summary: '基于近 90 天咨询数据，梳理热门品类、地区分布与学员决策关注点，供机构参考。',
    date: '2026-07-15',
    views: '6521',
    author: '优进好课运营',
    gradient: 'linear-gradient(135deg, #1e3f62, #3470a0)'
  }
]

export const newsCategories = ['全部', '报考指南', '政策解读', '平台动态', '行业新闻']

const articleBodyMap = {
  1: {
    lead: '2026 年成人高考报名窗口临近，多省教育考试院已发布网上填报时间。对希望提升学历的在职人员而言，提前准备材料、核对报名条件，是避免审核驳回的关键。',
    sections: [
      {
        heading: '报名时间与方式',
        paragraphs: [
          '根据已公布省份安排，多数地区网上报名集中在 8 月 25 日至 9 月上旬。具体以本省教育考试院公告为准，建议收藏官方网站并开启提醒。',
          '报名一般采用网上填报 + 现场确认（或线上核验）的方式。部分省份已实现全程网办，但仍需上传清晰的身份与学历证明材料。'
        ]
      },
      {
        heading: '材料清单（通用）',
        paragraphs: [
          '常见材料包括：本人身份证正反面、户口本或居住证（按当地要求）、前置学历毕业证与学信网备案表、近期免冠证件照。',
          '跨省报名、户籍与居住地不一致等情况，可能还需提供社保证明或居住登记材料，请提前向当地招办核实。'
        ]
      },
      {
        heading: '常见审核驳回原因',
        paragraphs: [
          '照片不合规、学历证明不清晰、报考层次与前置学历不匹配、信息填写错误，是最常见的几类驳回原因。',
          '建议在提交前逐项核对：姓名拼音、证件号码、报考科类与专业代码。如有疑问，可先通过平台免费咨询，由顾问协助核对报考条件。'
        ]
      }
    ]
  },
  2: {
    lead: '特种作业操作证（电工）复审政策持续细化。证件有效期、继续教育学时与换证流程，直接关系到持证人员能否合法上岗。',
    sections: [
      {
        heading: '有效期与复审窗口',
        paragraphs: [
          '低压电工等操作证一般实行定期复审。到期前 3 个月可申请复审；逾期未复审，证件可能失效，需按初次取证流程重新考核。',
          '复审通常包含继续教育与考核环节，具体学时与考核形式以当地应急管理部门或指定机构要求为准。'
        ]
      },
      {
        heading: '换证与材料准备',
        paragraphs: [
          '换证需准备身份证、原证件、近期照片及继续教育证明等材料。部分地区支持就近考场安排，缩短办理周期。',
          '建议在证件到期前尽早规划，避免旺季约考紧张。平台合作机构可提供理论复习、实操训练与出证进度跟进服务。'
        ]
      }
    ]
  },
  3: {
    lead: '优进好课持续完善合作机构网络。8 月新增 12 家已完成资质审核的合作机构，服务范围扩展至 5 个新城市。',
    sections: [
      {
        heading: '本月拓展概览',
        paragraphs: [
          '新增机构覆盖成人学历、职业资格与技能培训三大方向，均已通过营业执照、办学许可等核心资质核验。',
          '学员可在院校库按地区与品类筛选，对比在招课程后发起免费咨询，线索由平台统一分发至对应机构。'
        ]
      },
      {
        heading: '对学员与机构的意义',
        paragraphs: [
          '对学员而言，可选机构更多、就近报名更方便；对机构而言，可获得更精准的咨询线索与稳定的展示流量。',
          '后续平台将继续完善机构主页与课程详情，强化资质公示与咨询响应质量。'
        ]
      }
    ]
  },
  4: {
    lead: '职业教育法修订实施后，社会力量参与职业教育的空间进一步打开。非学历培训市场在规范中迎来结构性机会。',
    sections: [
      {
        heading: '政策导向',
        paragraphs: [
          '政策强调产教融合与高质量就业导向，鼓励面向市场的技能培训与证书培训。合规经营、透明公示成为机构立足的基础。',
          '对展示型招生平台而言，核验机构资质、清晰呈现课程信息，有助于学员做出更稳妥的选择。'
        ]
      },
      {
        heading: '市场机会观察',
        paragraphs: [
          '电工、教师资格、会计等职业资格，以及数字化技能、语言类培训需求保持活跃。区域下沉市场仍有供给缺口。',
          '机构若能把课程内容、学习方式与通关路径讲清楚，并配合及时咨询响应，更容易获得学员信任。'
        ]
      }
    ]
  },
  5: {
    lead: '自学考试路径灵活，但也最容易因信息不对称走弯路。选对专业与学习方式，往往比盲目报班更重要。',
    sections: [
      {
        heading: '选专业与拿证周期',
        paragraphs: [
          '专业选择应兼顾兴趣、工作相关度与通过难度。部分专业实践环节或加考科目较多，需提前评估时间成本。',
          '拿证周期因人而异，取决于每年可报考科目数、备考投入与统考通过情况。制定可执行的科目计划，比追求“最快拿证”口号更可靠。'
        ]
      },
      {
        heading: '如何甄别助学机构',
        paragraphs: [
          '优先查看办学资质、主讲师资与课程大纲是否完整，避免只看宣传承诺。可通过平台机构主页核对认证标识与在招课程。',
          '报名咨询时重点确认：学习形式、答疑机制、考试报名协助范围。平台不展示价格，学员可直接与机构沟通具体方案。'
        ]
      }
    ]
  },
  6: {
    lead: '教师资格证笔试报名窗口开启后，合理搭配科目与安排复习节奏，是提高一次通过率的关键。',
    sections: [
      {
        heading: '科目搭配建议',
        paragraphs: [
          '不同学段笔试科目不同。在职备考者可优先保证综合素质与教育知识等公共科目，再攻坚学科知识。',
          '时间紧张时可分批次报考，但需注意成绩有效期与面试衔接，避免出现“笔试过了面试窗口错位”的情况。'
        ]
      },
      {
        heading: '备考时间表示例',
        paragraphs: [
          '报名前后 2 周：梳理考纲与真题题型，完成一轮知识点摸底。考前 4–6 周：分模块精讲 + 套题训练。考前 1–2 周：错题复盘与薄弱项冲刺。',
          '平台合作课程覆盖笔试各学段，学员可按自身基础选择直播或录播形式，并结合免费咨询明确备考路径。'
        ]
      }
    ]
  },
  7: {
    lead: '国家开放大学适合在职人员提升学历，入学条件相对清晰，学习以网络学习为主，毕业需满足学分与论文等要求。',
    sections: [
      {
        heading: '入学与学习方式',
        paragraphs: [
          '一般需满足相应学历起点，按春、秋两季组织招生。学习以线上课程为主，部分专业安排线下辅导或实践环节。',
          '学员需关注学习平台任务节点，按时完成形考作业与期末考试，避免因缺考或缺作业影响毕业进度。'
        ]
      },
      {
        heading: '毕业与学位',
        paragraphs: [
          '毕业通常要求修满学分、通过毕业审核，申请学位另有外语、论文成绩等条件，以当年学校规定为准。',
          '报考前建议通过平台咨询确认专业培养方案与本地学习中心支持情况，再决定报名路径。'
        ]
      }
    ]
  },
  8: {
    lead: '基于近 90 天平台咨询数据，学历提升仍是学员第一需求，职业资格紧随其后。地区与决策关注点也呈现清晰特征。',
    sections: [
      {
        heading: '品类与地区分布',
        paragraphs: [
          '咨询量靠前的品类依次为成人高考/专升本、自考助学、电工与教师资格等职业资格项目。一线及省会城市咨询更集中，下沉市场增速更快。',
          '学员对“是否可在职学习”“通关路径是否清晰”“机构是否已认证”三类问题最为关心。'
        ]
      },
      {
        heading: '给合作机构的建议',
        paragraphs: [
          '完善课程大纲与师资介绍，缩短首次响应时间，有助于提升咨询转化。平台将持续优化线索分发与机构主页展示。',
          '欢迎更多合规机构入驻，共同为学员提供可信、可对比的课程选择。'
        ]
      }
    ]
  }
}

export function getArticleById(id) {
  return news.find(n => String(n.id) === String(id)) || null
}

export function getArticleDetail(article) {
  if (!article) return null
  const extra = articleBodyMap[article.id] || {}
  return {
    ...article,
    author: article.author || '优进好课编辑部',
    lead: extra.lead || article.summary,
    sections: extra.sections || [
      {
        heading: '内容概要',
        paragraphs: [article.summary, '更多细节将持续更新，欢迎关注优进好课资讯中心，或通过平台发起免费咨询获取一对一解答。']
      }
    ]
  }
}

export function getRelatedArticles(article, limit = 3) {
  if (!article) return []
  const sameCategory = news.filter(n => n.id !== article.id && n.category === article.category)
  if (sameCategory.length >= limit) return sameCategory.slice(0, limit)
  const rest = news.filter(n => n.id !== article.id && n.category !== article.category)
  return [...sameCategory, ...rest].slice(0, limit)
}

function viewsScore(views) {
  const text = String(views).replace(/,/g, '').trim()
  if (text.includes('万')) {
    return Number.parseFloat(text) * 10000
  }
  return Number.parseFloat(text) || 0
}

export function getHotArticles(limit = 5) {
  return [...news].sort((a, b) => viewsScore(b.views) - viewsScore(a.views)).slice(0, limit)
}
