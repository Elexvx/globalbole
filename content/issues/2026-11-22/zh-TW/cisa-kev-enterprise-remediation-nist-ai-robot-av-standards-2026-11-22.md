---
title: "美網安局將SAP、思科與VMware四項在野高危漏洞列入KEV目錄，NIST匯總銀行業超級智慧監管與自動駕駛可信仿真國際標準"
slug: "cisa-kev-enterprise-remediation-nist-ai-robot-av-standards-2026-11-22"
translationKey: "cisa-kev-enterprise-remediation-nist-ai-robot-av-standards-2026-11-22"
issue: "2026-11-22"
lang: "zh-TW"
category: "technology"
author: "全球伯乐 News"
authorRole: "資料整理"
date: "2026-11-22"
description: "美國網路安全和基礎設施安全局（CISA）將SAP NetWeaver、思科Expressway、VMware vCenter與Apache Roller四項在野被利用漏洞增列至已知被利用漏洞（KEV）目錄並依BOD 26-04指令強制聯邦機構限期修復；美國國家標準與技術研究院（NIST）同期發布國際標準化動態，揭露美國貨幣監理署銀行業超級智慧監管框架、ISO首項自動駕駛可信仿真規範及首部全球可信技術標準（xGTT）。"
cover: "/news-media/2026-11-22/cisa-kev-enterprise-remediation-nist-ai-robot-av-standards-2026-11-22-editorial.webp"
coverAlt: "AI生成概念示意圖：企業級核心軟體漏洞治理與前沿智慧技術國際標準化協調的概念畫面，並非新聞現場照片。"
tags: ["人工智慧","網路安全","科技政策"]
readTime: 5
draft: false
---

2026年11月20日，美國聯邦網路安全主管部門與國家計量標準機構相繼發布企業核心軟體在野漏洞緊急修復指令及全球前沿技術標準路線圖。[美國網路安全和基礎設施安全局（CISA）](https://www.cisa.gov/news-events/alerts/2026/11/20/cisa-adds-four-known-exploited-vulnerabilities-catalog)宣布將涵蓋SAP NetWeaver、思科Expressway系列、VMware vCenter與Apache Roller的四項已被攻擊者實際利用的高危漏洞增列至「已知被利用漏洞（KEV）目錄」，並依據《約束性操作指令26-04》（BOD 26-04）責令聯邦文職行政部門排查修補程式安裝前的潛在入侵痕跡。同日，[美國國家標準與技術研究院（NIST）標準協調辦公室](https://www.nist.gov/news-events/news/2026/11/us-and-international-standardization-news-and-activities-november-19-2026)發布最新一期美國與國際標準化動態簡報，集中揭露銀行業「超級智慧（super intelligence）」監管框架、營運技術（OT）安全指南草案、韓國智慧機器人立法及國際標準化組織（ISO）首項自動駕駛車輛可信仿真技術規範[^1][^2]。

![AI生成概念示意圖：企業級核心軟體漏洞治理與前沿智慧技術國際標準化協調的概念畫面，並非新聞現場照片。](/news-media/2026-11-22/cisa-kev-enterprise-remediation-nist-ai-robot-av-standards-2026-11-22-editorial.webp)

AI生成概念示意圖：用於說明美國網路安全和基礎設施安全局（CISA）已知被利用漏洞（KEV）緊急修復指令與美國國家標準與技術研究院（NIST）國際智慧技術標準化動態主題，並非美國網安局或標準研究院現場照片。

## CISA將SAP、思科、VMware及Apache四項在野利用漏洞納入KEV並執行BOD 26-04事前失陷排查要求

根據[CISA於11月20日發布的已知被利用漏洞目錄更新通告](https://www.cisa.gov/news-events/alerts/2026/11/20/cisa-adds-four-known-exploited-vulnerabilities-catalog)，本次被確認存在真實野攻擊證據的四項漏洞橫跨企業資源規劃（ERP）、統一通信閘道器、虛擬化雲端管理平台與開源內容系統：第一項為`CVE-2025-42884`（SAP NetWeaver資料查詢邏輯中特殊元素中和不當漏洞）；第二項為`CVE-2026-76466`（Cisco Expressway系列協作閘道器使用硬編碼憑據漏洞）；第三項為`CVE-2026-123890`（VMware vCenter利用備用路徑或通道繞過身分驗證漏洞）；第四項為`CVE-2026-129448`（Apache Roller不可信資料反序列化漏洞）。這四類組件大多部署在政企內網核心邊界或公網暴露介面，一旦被突破極易導致橫向權限接管[^1]。

在強制響應機制層面，[CISA漏洞通告](https://www.cisa.gov/news-events/alerts/2026/11/20/cisa-adds-four-known-exploited-vulnerabilities-catalog)首次系統援引《約束性操作指令26-04：基於風險優先部署安全更新》（BOD 26-04），對所有聯邦文職行政部門（FCEB）提出較往年更為嚴苛的差異化處置標準。BOD 26-04不僅要求各聯邦機構按期在截止日之前完成KEV目錄漏洞修補或停用受影響產品，更特別規定：凡部署在公網暴露資產上、且一旦被利用即可賦予攻擊者系統完全控制權的KEV高危漏洞，必須被列為最高優先級予以加速封堵；同時，維運團隊在套用安全更新時，必須同步開展日誌溯源與威脅狩獵，核查威脅行為體是否已在修補程式安裝前利用該漏洞侵入內部系統[^1]。

## NIST通報美澳韓超級智慧監管與機器人標準進展，ISO發布首部自動駕駛可信仿真規範與xGTT全球可信技術標準

在前沿科技規則與產業標準協同方面，[NIST標準協調辦公室戰略標準資訊服務（SSIS）發布的11月19日國際標準化通報](https://www.nist.gov/news-events/news/2026/11/us-and-international-standardization-news-and-activities-november-19-2026)匯總了金融監管、工業控制安全與密碼敏捷性領域的密集動作。在美國國內，美國貨幣監理署（OCC）正式出台針對商業銀行應用「超級智慧（super intelligence）」的監管框架；NIST就新版《營運技術（OT）安全指南》草案與《對抗性機器學習分類法（Adversarial Machine Learning Taxonomy）》草案開啟公開徵求意見期；美國國家標準學會（ANSI）公開徵集關於「密碼敏捷性（cryptographic agility）」標準體系的技術建議；美國國家安全委員會（NSC）亦發布了工作場所安全技術落地實施新框架[^2]。

在亞太與多邊國際標準舞台上，[NIST標準化簡報](https://www.nist.gov/news-events/news/2026/11/us-and-international-standardization-news-and-activities-november-19-2026)記錄了多項跨國立法與產業聯盟突破：澳洲宣布設立專門的「超級智慧安全監管機構」；韓國國會提交涵蓋超級智慧安全評估與強制測試要求的綜合性《智慧機器人法案》，同時三星電子（Samsung）、SK海力士（SK hynix）與美光科技（Micron）三大記憶體晶片巨頭建立合作夥伴關係，聯合制定移動機器人充電介面與能效標準。在國際標準組織層面，國際標準化組織（ISO）在韓國首爾召開無人機標準工作會議，重點推進氫動力無人機、機載超級智慧及空域通信安全標準；ISO同期正式出版全球首部針對自動駕駛車輛「可信仿真（trusted simulation）」的技術規範，而首部全球可信技術標準（xGTT）亦於本周正式頒布實施[^2]。

[^1]: 2026-11-20 · [CISA Adds Four Known Exploited Vulnerabilities to Catalog](https://www.cisa.gov/news-events/alerts/2026/11/20/cisa-adds-four-known-exploited-vulnerabilities-catalog) · 美國網路安全和基礎設施安全局（CISA）.
[^2]: 2026-11-20 · [US and International Standardization News and Activities — November 19, 2026](https://www.nist.gov/news-events/news/2026/11/us-and-international-standardization-news-and-activities-november-19-2026) · 美國國家標準與技術研究院（NIST）.
