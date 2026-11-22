---
title: "美网安局将SAP、思科与VMware四项在野高危漏洞列入KEV目录，NIST汇总银行业超级智能监管与自动驾驶可信仿真国际标准"
slug: "cisa-kev-enterprise-remediation-nist-ai-robot-av-standards-2026-11-22"
translationKey: "cisa-kev-enterprise-remediation-nist-ai-robot-av-standards-2026-11-22"
issue: "2026-11-22"
lang: "zh-CN"
category: "technology"
author: "全球伯乐 News"
authorRole: "资料整理"
date: "2026-11-22"
description: "美国网络安全和基础设施安全局（CISA）将SAP NetWeaver、思科Expressway、VMware vCenter与Apache Roller四项在野被利用漏洞增列至已知被利用漏洞（KEV）目录并依BOD 26-04指令强制联邦机构限期修复；美国国家标准与技术研究院（NIST）同期发布国际标准化动态，披露美国货币监理署银行业超级智能监管框架、ISO首项自动驾驶可信仿真规范及首部全球可信技术标准（xGTT）。"
cover: "/news-media/2026-11-22/cisa-kev-enterprise-remediation-nist-ai-robot-av-standards-2026-11-22-editorial.webp"
coverAlt: "AI生成概念示意图：企业级核心软件漏洞治理与前沿智能技术国际标准化协调的概念画面，并非新闻现场照片。"
tags: ["人工智能","网络安全","科技政策"]
readTime: 5
draft: false
---

2026年11月20日，美国联邦网络安全主管部门与国家计量标准机构相继发布企业核心软件在野漏洞紧急修复指令及全球前沿技术标准路线图。[美国网络安全和基础设施安全局（CISA）](https://www.cisa.gov/news-events/alerts/2026/11/20/cisa-adds-four-known-exploited-vulnerabilities-catalog)宣布将涵盖SAP NetWeaver、思科Expressway系列、VMware vCenter与Apache Roller的四项已被攻击者实际利用的高危漏洞增列至“已知被利用漏洞（KEV）目录”，并依据《约束性操作指令26-04》（BOD 26-04）责令联邦文职行政部门排查补丁安装前的潜在入侵痕迹。同日，[美国国家标准与技术研究院（NIST）标准协调办公室](https://www.nist.gov/news-events/news/2026/11/us-and-international-standardization-news-and-activities-november-19-2026)发布最新一期美国与国际标准化动态简报，集中披露银行业“超级智能（super intelligence）”监管框架、运营技术（OT）安全指南草案、韩国智能机器人立法及国际标准化组织（ISO）首项自动驾驶车辆可信仿真技术规范[^1][^2]。

![AI生成概念示意图：企业级核心软件漏洞治理与前沿智能技术国际标准化协调的概念画面，并非新闻现场照片。](/news-media/2026-11-22/cisa-kev-enterprise-remediation-nist-ai-robot-av-standards-2026-11-22-editorial.webp)

AI生成概念示意图：用于说明美国网络安全和基础设施安全局（CISA）已知被利用漏洞（KEV）紧急修复指令与美国国家标准与技术研究院（NIST）国际智能技术标准化动态主题，并非美国网安局或标准研究院现场照片。

## CISA将SAP、思科、VMware及Apache四项在野利用漏洞纳入KEV并执行BOD 26-04事前失陷排查要求

根据[CISA于11月20日发布的已知被利用漏洞目录更新通告](https://www.cisa.gov/news-events/alerts/2026/11/20/cisa-adds-four-known-exploited-vulnerabilities-catalog)，本次被确认存在真实在野攻击证据的四项漏洞横跨企业资源计划（ERP）、统一通信网关、虚拟化云管理平台与开源内容系统：第一项为`CVE-2025-42884`（SAP NetWeaver数据查询逻辑中特殊元素中和不当漏洞）；第二项为`CVE-2026-76466`（Cisco Expressway系列协作网关使用硬编码凭据漏洞）；第三项为`CVE-2026-123890`（VMware vCenter利用备用路径或通道绕过身份验证漏洞）；第四项为`CVE-2026-129448`（Apache Roller不可信数据反序列化漏洞）。这四类组件大多部署在政企内网核心边界或公网暴露接口，一旦被突破极易导致横向权限接管[^1]。

在强制响应机制层面，[CISA漏洞通告](https://www.cisa.gov/news-events/alerts/2026/11/20/cisa-adds-four-known-exploited-vulnerabilities-catalog)首次系统援引《约束性操作指令26-04：基于风险优先部署安全更新》（BOD 26-04），对所有联邦文职行政部门（FCEB）提出较往年更为严苛的差异化处置标准。BOD 26-04不仅要求各联邦机构按期在截止日之前完成KEV目录漏洞补丁部署或停用受影响产品，更特别规定：凡部署在公网暴露资产上、且一旦被利用即可赋予攻击者系统完全控制权的KEV高危漏洞，必须被列为最高优先级予以加速封堵；同时，运维团队在应用安全更新时，必须同步开展日志溯源与威胁狩猎，核查威胁行为体是否已在补丁安装前利用该漏洞侵入内部系统[^1]。

## NIST通报美澳韩超级智能监管与机器人标准进展，ISO发布首部自动驾驶可信仿真规范与xGTT全球可信技术标准

在前沿科技规则与行业标准协同方面，[NIST标准协调办公室战略标准信息服务（SSIS）发布的11月19日国际标准化通报](https://www.nist.gov/news-events/news/2026/11/us-and-international-standardization-news-and-activities-november-19-2026)汇总了金融监管、工业控制安全与密码敏捷性领域的密集动作。在美国国内，美国货币监理署（OCC）正式出台针对商业银行应用“超级智能（super intelligence）”的监管框架；NIST就新版《运营技术（OT）安全指南》草案与《对抗性机器学习分类法（Adversarial Machine Learning Taxonomy）》草案开启公开征求意见期；美国国家标准学会（ANSI）公开征集关于“密码敏捷性（cryptographic agility）”标准体系的技术建议；美国国家安全委员会（NSC）亦发布了工作场所安全技术落地实施新框架[^2]。

在亚太与多边国际标准舞台上，[NIST标准化简报](https://www.nist.gov/news-events/news/2026/11/us-and-international-standardization-news-and-activities-november-19-2026)记录了多项跨国立法与产业联盟突破：澳大利亚宣布设立专门的“超级智能安全监管机构”；韩国国会提交涵盖超级智能安全评估与强制测试要求的综合性《智能机器人法案》，同时三星电子（Samsung）、SK海力士（SK hynix）与美光科技（Micron）三大存储芯片巨头建立合作伙伴关系，联合制定移动机器人充电接口与能效标准。在国际标准组织层面，国际标准化组织（ISO）在韩国首尔召开无人机标准工作会议，重点推进氢动力无人机、机载超级智能及空域通信安全标准；ISO同期正式出版全球首部针对自动驾驶车辆“可信仿真（trusted simulation）”的技术规范，而首部全球可信技术标准（xGTT）亦于本周正式颁布实施[^2]。

[^1]: 2026-11-20 · [CISA Adds Four Known Exploited Vulnerabilities to Catalog](https://www.cisa.gov/news-events/alerts/2026/11/20/cisa-adds-four-known-exploited-vulnerabilities-catalog) · 美国网络安全和基础设施安全局（CISA）.
[^2]: 2026-11-20 · [US and International Standardization News and Activities — November 19, 2026](https://www.nist.gov/news-events/news/2026/11/us-and-international-standardization-news-and-activities-november-19-2026) · 美国国家标准与技术研究院（NIST）.
