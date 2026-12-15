// 读者看得到的文字里本站不用的夸张修辞，每项是要找的写法和改法。
// 写作步骤生成中文标题、摘要和推荐理由后逐个检查，命中时触发单次改写（packages/backend/src/editorial/analyze.ts 的 mendWording）。

export const READER_WORDING: ReadonlyArray<readonly [RegExp, string]> = [
  [/重磅|炸裂|逆天/u, "不用夸张修辞，直接陈述具体科研突破、装备参数或田间结果"],
  [/颠覆性|划时代|史无前例/u, "不用空泛定性词，直接写明性状指标、测产数据或监管进展"],
];
