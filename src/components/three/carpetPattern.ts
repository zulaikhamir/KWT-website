/**
 * The KWT carpet, as data. Every knot is an index into YARNS, and `readRow`
 * turns a row into the instruction a talim gives a weaver: how many knots, of
 * which colour. The 3D loom and the on-page readout both use this, so what is
 * read is exactly what gets woven.
 */
export const YARNS = [
  { name: "navy", hex: "#22346b" },
  { name: "saffron", hex: "#eaa63c" },
  { name: "cream", hex: "#fdeedd" },
  { name: "rose", hex: "#e76a92" },
  { name: "madder", hex: "#a3244e" },
  { name: "sage", hex: "#7f9a6c" },
  { name: "sky", hex: "#9db9d6" },
  { name: "wine", hex: "#5f1a3a" },
] as const;

export const COLS = 181;
export const ROWS = 253;

const MID_COL = (COLS - 1) / 2;
const MID_ROW = (ROWS - 1) / 2;

/**
 * A floral medallion carpet mirrors itself both ways, so only a quarter is
 * written down: from the centre knot outwards, row by row, two knots to a
 * letter. Each letter is 8 × the first yarn + the second.
 */
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const QUARTER =
  "SSSSSSSSSSSSSSXZTZLaJ8ktkkkUJhAJMbJ5LcJIBTJcP6SSSSSSSSSSSSSS7ITJaB_klskkihMIAJUbJLbhIAKbbR_SSSSSSSSSSSSSS7ZCbbQP8kkkkkUk" +
  "hAAMjbLbkIABSkSP6SSSSSSSSSSSSSXZIASAB8kkiTUikkIAJkbbbcRIAKSSR_SSSSSSSSSSSSSSbIAAABPkkibbUUShABJkjckhJABStSP6SSSSSSSSSSSS" +
  "S7JAAoAPkkkT_aiiUIAABUkkhtAAKVqR_SSSSSSSSSSVSS7JAAtAJ8kkib7UUkhAAAJJJJNoABSSSP6SSSSSSSSSSqSSZAAFoJ8kkkiTUikkIAABOJNJtAAK" +
  "QCR_SSSSSSSSSW1SSXZAAAJ8kkkklUkUJhAAA22NAFAABSASP6SSSSSSSSS2SSS7IAFoPkkkkklkihMIAAA21AAoAAKSSR_SSSSSSSSSVqSSXZAAtB8kkktl" +
  "skUJhAAAAFAAAAABSUSP6SSSSSSSSVtqSS7IAFAJ8kkttskikkIAAAFAAAAAAKjcR_SSSSSSSSSqVSSXZAAABPkklsskkUihAAAFoFAAAABTJcP6SSSSSSbc" +
  "qSSSXbICSAB8kkkskkiiUIAAFtotoAAAKbbR_SSSSSSjLiSSSS7JC2yAPkkkkkkkUShAAAtrbdtAABSkSP6iSSSSTZLSSSS7ZA2mQB8lskkklqkkIAAotbbb" +
  "oAAKSSR_biSSSyjbiSSX7ZIC0yBPktlu1ttUkhAJNFqSSZAABStSP5bSSS2qkiSSXbJAAW2QJ8lts20tqhMIJJoCUkhJAAKVqR_JdttuSSSSSS7JAAAQQB_k" +
  "tkkW0tUJhBJtCUkkJJABSSSP7cSVqSSSSSSXZAAAAABPklkkSSUqkMIAAoCSUhJAAKQCR_kSStSSSSSSS7IAAtABP8l20W2yWUkhAAFFoaTdAABSASP6SSSq" +
  "SSSSSS7ZAAFoBP8ku0W0m2yiUIAAttbbdoAAKSSR_SSSSSSSSSSXZIAFoBP8kl2i2kmWUShAAAttttoAABSUSP6SSSSSSSSSXbIAFoJP8kkskm0myqiUIAAA" +
  "totAAAAKjcR_SSSSSSSSSXbJAAtB_kkklkkW2yVUkhAAAFoAAAAABTJcP6SSSSSSS_7bJAQAAPkkltskiSytqkkIAAAFoAAAAAKbbR_SSSSSSS7bbJCTSAB8" +
  "kkltskkiUtUJhAAAA2oAAAABUkSP6SSSSSSXZJJATbaAPkkkklkkkkkqhMIAAA21oAAAAKSSR_SSSSSSXbIAATZLQJ8kkkklkkkklUkhAAAGxJttoABSVSP6" +
  "SSSSSXbIAACbJaB_kkkkklkkkkikkIAABJJJJtoAKVqR_SSX___bJAAACbbQPkkkkkkkkkkkUShAAAJJkhNAABSSSP6S_bbbbZAAAFSaQJ8kkkkkkkkkSiiU" +
  "IABJkkkRJAAKQCR__7ZJbbJAAAtoCAJ_kkkkkkkki20UShABJkbbkkJABSASP7bZIJJJAAAtoAAJ_kkkkskkkkm-SkkIABUjbbchAAKSSR_bZIAAAAAAtAAJ" +
  "J_kkkktkkkki20UhhABMbZJbkJABSUSP5JIAAACSQtBJJP_kkkkskkkkkkSihMIBJjbPJchJAKjcR_AAAAAAW2AAP__8kkkktkk2kkkkkUJhABMjZ5LcJIBT" +
  "JcP6AAAAAWkyAB8kkkkkkttkm2kkkkikkIABkbJLchAAKbbR_aQAAto2mQBPkkkkkkltkkm1skkkUkhAAMjbbbiJABUjiP5bAttoC2QBPkkkkkk2sskhJNsk" +
  "kiiUIAJMkbbkJIAKSSR_JatoAAAAAP8kkkkk21kkJKSJskkUShAAJKkkkJNABSVSP5LQAJAAABJ8kkkkkm1kkhSSSMskikUIAABJkJJtoAKVqR_bYAJJJJJJ" +
  "8kkkkkkkskkKTaRlm0UkhAAAJJJJItABSVSP7SAJ_5JJP8kkkkkkkltkhSbaMu2ihMIAAAGJNAAAAKQCR_ABJ8k___8kkkkkkkRVtkKSaRt2kUJhAAAAAtAA" +
  "AABSASP5JJ8kkkkkkkkkkkkR5VshKSRNskihMIAAAAtAAAAAKSSR_JP8kkkkkkkkkkkkiPKskkJJltkkUkhAAAAtAAAAABSUSP__8kkkkkkkkktkkkiKltkk" +
  "kktskikkIAAAttAAAAAKjcR_RP_8kkkkkkktkkkkkk1tltklskkUShAAAFtttAAABTJcP6RJP8kkkkkktkkkkkkm1ttslskkiiUIAJFFrdtAAAKbbR_CSRPk" +
  "kkkkklskkkkkk2kttu0kkkUkhAJJorbbtAABUjiP4CSR8kkkkkltkkkkm0mkkkn-0knikkIJJoAqSboAAKSSR_AACPkkkkk2tskSVk2kkkkn__6XJUJhAAFA" +
  "SUkJIABSVSP6AAR8kkkk21kki2Su0kkkn5JPPJihMIAAoSkkhJIAKVqR_aQCJ8kkkm1kkS22y0kkkk5JJP5UUJhAAFFSUkJIABSVSP7bQCP8kkkkski2k2Vk" +
  "kkk5KSSJSikkIAAttCSToAAKQCR_JaASPkkkklskW0mytkkknKQASKAUihAAFtrbbdAABSASP5LaCR8kkkkltk222Vs___JQAACJiiUIAAFtbbtAAAKSSR_J" +
  "aASPkkSkktsi22Ut_JJ5QAAAAEUShAAAtAFtAAABSUSP7bQCP8i20kltkkSUl5JKJKAAoAACkkIAAAtAAAAAAKjcR_aSCJ8kW-UklskltlvJSSSAAFoJMUkh" +
  "AAA2wAAAAABTJcP6AAR8ki2ykk2sltt35SAAAAAtKSihMIAAG2oAAAAAKbLR_AACPkkiSkkm0ttt25KAAAAAFpUUUJhAAA2wtttAABUjiP4CSR8ltskts2kk" +
  "kk3KAAAAAABSkikMIAAA2BNttAAKSSR_CSRPlttkttl1kkk_5QAAAAAAJSUUkhAAAJJJpIAABSVSP6RJP9tttu1ttRUn_JKAAAAAAAJJiiUIAABJKhJAAAKV" +
  "qR_JP_8ktkk20tp5X5JJQAAAAAAAJMUShAAJMkkiJIABSVSP5Pkkktkkk20iPP5KSSAAAAAAAAAiiUIAJMjbckJIAKQCR__5kkkkkkkkkiK5KQAAAAAAAAAA" +
  "AUkhABKkbbbkJABSASP4AMkkkkkkkkk2vJQAAAAAAAAAAACkkIABkbJLchAAKSSR_ABkkkkkkkkkm15QAAAAAAAAAAAAUJhABMbZ5LkJIBSUSP4AMkkkkkiS" +
  "kk2vKAAAAtoAAAAAAChMIBJkZPJbhJAKjcR_AMkkktkSTSUkk5QAAAFoAAAAAAAUkhABJjZJbcJABTJcP4MkkkltqbbakklKAAAAtJOJAAAACkkIABkbbbch" +
  "tAKbLR_JkkkkttTJLSkn_KAAAJIA2JttAAUShABJkbbciJoBUjiP8kkkkktTZJbUnJJQAAJAAG2BtAACiUIABJUckhJNAKSSR_kkkkkkqTJLSnJSAAABAACQ" +
  "AJAAAUShAAAJkiJIAABSVSP8kkkkklybbanJSAAAAAASTSAIAACkkIAABJJJJAAAKVqR_kkiUkkuSTSU5KAAAAAACbbaBAAAUkhAAAABJoAAABStSP8kSSkk" +
  "l0iSk_KQAAAAACbJbWxAAChMIAAAABoAAAAKQCR_kiXSkklsm2k5QAAAAAATJJa2IAAUJhAAAAFoAAAABSASP8lSSUkkls22vKAAAAAACbJbWIAACkkIAAAF" +
  "toAAAAKQSR_ktiUkkkttut5KAAAAAASbbaBAAAUkhAAAAttAAAABSUSP8ltsltltskkk5QAAAAFtSbSBtAACiUIAJIottAAAAKjcR_kttslskkkkknKAAAAA" +
  "ttKWJtoAEUShAJJIFttoAABTJcP8u0lkttkkkkk5KJJAAAAAJJAtAQSiUIBJNAbbdoAAKZLR_l2ksklskkkk5KRSRFoAAAAAFASUUkhAAFAAbbdAABUbiP8u" +
  "0kkktkkkk5KpUiNtAAAAAAACbahMIAAoASSTJAAKSSR_l0kkklskkknKVqSVtAAAAAAACbcUJhAAFCSkkJIABSVSP8tkkkltkkkkhkkkkkgAAAAAAEUcihMI" +
  "AAtSUkhJAAKVqR_SSSSSSSSSSSSSSSSSSSSSSSSSSSUkhAAFtqSSZIABStSP8kkkkkkkkkkkkkkkkkkkkkkkkkkkkkIAAttbbboAAKQCR_JkSkJkSUhMiShJ" +
  "kSkJMSUhMiShJkJhAAAorbbtAABSASP5MiUhJiSkJkSUJMiUhJiSkJkSUJMhMIAAFoAtoAAAKQSR_kkkkkkkkkkkkkkkkkkkkkkkkkkkkkhAAG1AFAAAABSS" +
  "SP5JJJJJJJJJJJJJJJJJJJJJJJJJJJJJIAA21AAAAAAKjcR_AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAG2FFtAAABTJaP4AAAAAAAAAAAAAAAAAAAAAAAAAA" +
  "AAAAAA2AFttoAAKZLR_IAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAwANtAAABUbiP5IJAAAFAAAAAAAAAJBJBIAAAAAAAFtoAABIJNJAAAKSSR_JJIAAFtAAA" +
  "AttAABJJJJAAAoAAAFtoAAAJJJJIAABSVSP8kRAAAtopJtttoAAMikiIAAtAFtttoAAABkUkRAAAKVqR_bkJJAFtoJJFtAAJJkjchJIFttJJAtAABJMkbkJJ" +
  "ABStSP7bkhIAtoASJAtABKUbbckJAttAKRAFoAJSjbbkhIAKQCR_LbkIAFAACQAAtABkbZbchAFtAASAAGoAMjbLbkIABSASP5LchIFADaSQYA1BMbZJbkJA" +
  "tAbSSDG2oJjbJLchIAKQSR_5LcJN2AbUibA2xJjZPJbhJoADakTY21JMbJ5LcJIBSSSP5LbhO21rakTdu2pKjZJbcJuwtbUibt2FJUbJLbhIAKjcR_LbkNG2" +
  "tbUibt2wpkbZbchu22rakTduwFMjbLbkIABTJaP7bcRIAArakTdAwBMjbbbiJ22FbUiboAAJkbbbcRIAKZLR_ckhJAAFrZLdoAAJMkbkkJIAAtbJbtAABJkj" +
  "ckhJABUbiP8khAAAAFpJNoAAAAKkkkIAAAAtJJtAAAABUkkhAAAKSSR_JJIAAAAAJJAAAAABJJJJAAAAABJIAAAAAJJJJIAABSVSP5IJAAAAAAAAAAAAAJJJ" +
  "BIAAAAAAAAAAAABIJIJAAAKVqR_IAAAAAAAAAAAAAAABJAAAAAAAAAAAAAAAAAIAAAABStSP4AAAAAAAAAAAAAAAABIAAAAAAAAAAAAAAAAAAAAAAKQCR_AA" +
  "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABSASP5JJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKQSR_SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS" +
  "SSSSSSSSSSSSSP7iSSSSjaSSSSjaSSSSjaSSSSjaSSSSjaSSSSjcSSSSjcR_LitQCjLitQCjLitQCTLitQCTLatoCTJatoCTJatoCTJaP5cVqAUZcVqASZcV" +
  "tASZLStACZLStACZLStACZLStACZLh_bSSSSUbSSSSUbSSSSUbSSSSUbiSSSUbiSSSUbiSSSUbiP6SSSSSSSSSSSSSSSSSSSSSSSSiSSSSSiSSSSSiSSSSSi" +
  "R_JJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJP_________________________________________________________________________" +
  "__________________4";

/** KWT, knotted in navy across the medallion. One line per row, top first, each bit a knot. */
const WORD = ["0", "e0f3c0079ffe", "e1e1c0071ffe", "e3c1c3871ffe", "e381e3c701e0", "e781e7cf01e0", "ef00e7cf01e0", "ff00e7ee01e0", "ff80efee01e0", "e780fefe01e0", "e3c0fefe01e0", "e3c07c7c01e0", "e1e07c7c01e0", "e1e07c7c01e0", "e0f0783c01e0", "e0f0383c01e0", "0"];
const WORD_COLS = 49;

function knot(c: number, r: number): number {
  const x = c - MID_COL, y = MID_ROW - r;
  const line = WORD[y + (WORD.length - 1) / 2];
  const bit = (WORD_COLS - 1) / 2 - x;
  if (line && bit >= 0 && bit < WORD_COLS && Math.floor(parseInt(line, 16) / 2 ** bit) % 2) return 0;
  const i = Math.abs(y) * (MID_COL + 1) + Math.abs(x);
  const pair = LETTERS.indexOf(QUARTER[i >> 1]);
  return i % 2 ? pair & 7 : pair >> 3;
}

/** Row 0 is the first one woven, at the bottom of the loom. */
export const PATTERN: number[][] = Array.from({ length: ROWS }, (_, r) => Array.from({ length: COLS }, (_, c) => knot(c, r)));

export type Instruction = { count: number; yarn: number };

export function readRow(r: number): Instruction[] {
  const out: Instruction[] = [];
  for (const yarn of PATTERN[r]) {
    const last = out[out.length - 1];
    if (last && last.yarn === yarn) last.count++;
    else out.push({ count: 1, yarn });
  }
  return out;
}
