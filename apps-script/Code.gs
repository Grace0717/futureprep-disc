/**
 * FuturePrep · CORE 40 (Pilot v3.1) — 구글 시트 집계용 Apps Script
 * 분당우리교회 2부 찬양대·챔버 워크숍 사전검사 (2026. 12. 27.)
 *
 * 사용 순서
 *  1. script.google.com → 새 프로젝트 → 이 파일 전체를 붙여 넣기
 *  2. setupSignature() 실행 (권한 승인) → 로그에 운영/연구 시트 URL이 찍힘
 *  3. 배포 → 새 배포 → 유형: 웹 앱 / 실행: 나 / 액세스: 모든 사용자 → 배포
 *  4. 웹 앱 URL(.../exec)을 index.html 의 CONFIG.ENDPOINT 에 붙여 넣기
 */

const VERSION = "CORE 40 · Pilot v3.1";
const TYPES = ["D","I","S","C"];
const BANK = [
  ["의견이 다를 때 내 생각을 직접 말하는 편이다.","여러 사람이 망설이면 먼저 방향을 제안한다.","결정을 내릴 수 있는 상황에서는 오래 미루지 않는다.","시간이 부족하면 핵심 결과를 우선한다.","방법이 완전히 정해지기 전에 시작하는 편이다.","함께하는 일에서 목표를 먼저 정한다.","공동 활동에서 진행을 주도하는 편이다.","기존 방식에 의문이 들면 다른 방식을 제안한다.","내가 맡을 일의 방법을 스스로 정하는 것을 선호한다.","의견을 나눌 때 결론을 빨리 내고 싶어진다."],
  ["처음 만난 사람에게 먼저 말을 건다.","새로운 생각이 떠오르면 다른 사람에게 이야기한다.","조용한 모임에서 대화를 시작하는 편이다.","여러 사람 앞에서 내 경험을 이야기하는 것이 편하다.","좋은 소식이 있으면 주변 사람에게 바로 알린다.","함께 활동할 사람을 먼저 초대하는 편이다.","대화할 때 표정이나 몸짓을 많이 사용하는 편이다.","새로운 활동에 대한 기대감을 말로 표현한다.","다른 사람과 이야기하면서 생각을 정리하는 편이다.","모임에서 여러 사람과 두루 이야기하는 편이다."],
  ["함께하는 일에서 익숙한 진행 방식을 선호한다.","상대가 생각을 정리할 때 기다리는 편이다.","갑작스러운 변화에는 적응할 시간이 필요한 편이다.","의견이 엇갈리면 서로 받아들일 수 있는 방향을 찾는다.","새로운 모임보다 익숙한 모임에서 활동하는 것이 편하다.","일을 일정한 속도로 진행하는 편이다.","함께하는 사람의 진행 속도에 맞추는 편이다.","맡은 역할이 일정하게 유지되는 것을 선호한다.","의견이 다를 때 상대의 입장을 먼저 듣는 편이다.","새로운 방식은 단계적으로 익히는 편이다."],
  ["일을 시작하기 전에 필요한 조건을 확인한다.","설명을 들으면 그 근거가 무엇인지 확인한다.","여러 방법의 장단점을 비교한 뒤 선택한다.","기준이 모호하면 구체적인 기준을 묻는다.","실행하기 전에 예상되는 문제를 살펴본다.","결과에 큰 영향이 없는 세부 사항도 확인하는 편이다.","여러 단계가 있는 일은 순서를 정리한 뒤 시작한다.","완료한 결과를 정해진 기준과 비교한다.","새로운 방법을 쓰기 전에 작동 원리를 알고 싶어진다.","의견을 판단할 때 확인 가능한 정보를 우선한다."]
];
const PROFILE = [
  ['결단과 실행','목표 설정, 자기주장, 신속한 결정','결론과 선택지를 먼저 제시하기','속도를 높이다 다른 의견을 놓칠 수 있는지 점검하기','결정 전에 한 사람의 의견을 더 듣기','저는 이 방향을 제안합니다. 다른 의견도 듣고 싶습니다.'],
  ['표현과 연결','아이디어 공유, 관계 시작, 참여 촉진','대화의 목적을 알리고 생각을 나누기','대화가 실행 약속 없이 끝나는지 점검하기','대화 끝에 다음 행동과 기한을 정하기','좋은 생각입니다. 다음에 무엇을 하면 좋을까요?'],
  ['돌봄과 지속','꾸준한 협력, 안정적인 진행, 관계 조율','변경 사항을 미리 알리고 생각할 시간 주기','불편한 의견을 미루거나 부담을 혼자 지는지 점검하기','작은 요청이나 반대 의견을 한 문장으로 표현하기','함께하고 싶지만 이 부분은 조정이 필요합니다.'],
  ['분별과 정교함','근거 비교, 기준 확인, 오류 점검','기대 기준과 필요한 정보를 구체적으로 나누기','확인을 반복하다 실행이 늦어지는지 점검하기','필수 기준을 정하고 작은 실행부터 시작하기','필수 조건은 확인했습니다. 우선 작은 단계부터 해보겠습니다.']
];
const CHOICES = ['전혀 그렇지 않다','그렇지 않은 편이다','어느 쪽도 아니다','그런 편이다','매우 그렇다','판단하기 어렵다'];
const POLICY = 'FP-PILOT-2026-12-v1';
const WEB_PARTS = ['2부 찬양대','챔버','기타·스태프'];
const SHEET_RESP = '응답';
const SHEET_HEAD = ['ID','제출','행사','버전','별칭','소속','대상','응답JSON','점수JSON','만료','동의버전','연구동의','연구철회코드'];

function items_(){return Array.from({length:40},(_,q)=>{let t=(q%4+Math.floor(q/4))%4;return {t,id:TYPES[t]+String(Math.floor(q/4)+1).padStart(2,'0'),text:BANK[t][Math.floor(q/4)]};});}
function score_(a){if(!Array.isArray(a)||a.length!==40||a.some(v=>!Number.isInteger(v)||v<0||v>5))throw Error('응답 형식 오류');let sum=[0,0,0,0],n=[0,0,0,0];items_().forEach((it,i)=>{if(a[i]){sum[it.t]+=a[i];n[it.t]++;}});let scores=sum.map((v,i)=>n[i]>=8?Math.round(v/n[i]*100)/100:null);let full=scores.every(v=>v!==null),max=full?Math.max(...scores):null;return {scores,n,full,lead:full?TYPES.filter((t,i)=>scores[i]===max):[],flags:[n.some(v=>v<10)?'판단 보류 응답 있음':'',[1,2,3,4,5].some(v=>a.filter(x=>x===v).length>=36)?'동일 선택 집중: 해석 참고':''].filter(Boolean)};}

/* ───────────────────────── 설치 ───────────────────────── */
function setupSignature(){
  selfTest();
  let p = PropertiesService.getScriptProperties();
  if (p.getProperty('FP3_BOOK')) throw Error('이미 설치됨');
  let b = SpreadsheetApp.create('FuturePrep Signature Pilot 운영');
  let r = SpreadsheetApp.create('FuturePrep Signature Pilot 연구 — 접근 제한');
  p.setProperties({FP3_BOOK: b.getId(), FP3_RESEARCH: r.getId()});
  b.getSheets()[0].setName('행사설정').appendRow(['코드','제목','안내','대상 adult/youth','소속선택 | 구분','보유일수','문의','상태','이름필수','연구허용','연구보유일수','개인정보 검토완료']);
  b.getSheetByName('행사설정').appendRow(['GENERAL','나의 행동 프로파일','','adult','','90','','CLOSED','NO','NO',365,'NO']);
  b.insertSheet(SHEET_RESP).appendRow(SHEET_HEAD);
  r.getSheets()[0].setName('연구').appendRow(['철회코드','버전','대상','응답JSON','만료','동의버전']);
  ScriptApp.newTrigger('purgeExpired').timeBased().everyDays(1).create();
  Logger.log('운영 시트: ' + b.getUrl());
  Logger.log('연구 시트: ' + r.getUrl());
  Logger.log('웹 앱 배포 후 URL을 index.html 의 CONFIG.ENDPOINT 에 넣으세요.');
}

/* 웹앱(GitHub Pages) 전용 행사 행을 미리 만들고 싶을 때 한 번 실행 */
function setupWebEvent(){
  const key = 'BUNDANG-2026-12-27';
  const b = book_();
  const sh = b.getSheetByName('행사설정');
  const v = sh.getDataRange().getDisplayValues();
  if (v.some(r => r[0] === key)) { Logger.log('이미 있음: ' + key); return; }
  sh.appendRow([key,'분당우리교회 2부 찬양대·챔버 워크숍','','adult','2부 찬양대|챔버|기타·스태프',90,'futureprep.kr','OPEN','YES','YES',365,'YES']);
  Logger.log('행사 행 추가: ' + key);
}

function book_(){ return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('FP3_BOOK')); }
function research_(){ return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('FP3_RESEARCH')); }

function event_(key){
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(key)) throw Error('행사 코드 오류');
  let r = book_().getSheetByName('행사설정').getDataRange().getDisplayValues().slice(1).find(r => r[0] === key);
  if (!r || r[7] !== 'OPEN' || r[11] !== 'YES' || r[3] !== 'adult' || !r[6] || !Number.isInteger(+r[5]) || +r[5] < 1 || +r[5] > 90)
    throw Error('접수 준비 중이거나 종료된 검사입니다.');
  return {key, title: r[1], intro: r[2], audience: r[3], parts: r[4].split('|').filter(Boolean), days: +r[5], contact: r[6], nameRequired: r[8] === 'YES', research: r[9] === 'YES' && Number.isInteger(+r[10]) && +r[10] > 0 && +r[10] <= 1825, researchDays: +r[10], policy: POLICY};
}

/* ───────────────────────── HtmlService 버전(참고용, 그대로 유지) ───────────────────────── */
function doGet(e){
  if (!e || !e.parameter || !e.parameter.event) {
    return ContentService.createTextOutput('FuturePrep CORE 40 endpoint · POST only').setMimeType(ContentService.MimeType.TEXT);
  }
  let t = HtmlService.createTemplateFromFile('Index');
  t.key = String(e.parameter.event || 'GENERAL');
  return t.evaluate().setTitle('FuturePrep Behavioral Profile').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function getAssessment(key){
  if (key === 'QA_DEMO') return {event:{key, title:"가상 응답 전용 테스트", intro:"실제 이름이나 소속을 입력하지 마세요. 응답은 저장되지 않습니다.", audience:"adult", parts:["가상 테스트"], days:0, contact:"저장하지 않는 테스트", nameRequired:false, research:false, researchDays:0, policy:POLICY}, version:VERSION, items:items_().map(x=>x.text), choices:CHOICES};
  return {event:event_(key), version:VERSION, items:items_().map(x=>x.text), choices:CHOICES};
}

function submitAssessment(p){
  if (p && p.key === 'QA_DEMO') { if (p.consent !== true || p.policy !== POLICY) throw Error("테스트 확인 필요"); return {x:score_(p.answers), profiles:PROFILE, withdraw:""}; }
  let e = event_(p.key), name = String(p.name||'').trim(), part = String(p.part||'').trim();
  if (p.consent !== true || p.policy !== POLICY || !/^[a-f0-9]{48}$/.test(p.id) || name.length > 80 || part.length > 80 || (e.nameRequired && !name) || (e.parts.length && !e.parts.includes(part))) throw Error('입력 내용을 확인해 주세요.');
  return save_({key:e.key, id:p.id, name, part, audience:e.audience, answers:p.answers, days:e.days, researchAllowed:e.research, research:p.research === true, withdrawPrefix:true, policy:p.policy});
}

/* ───────────────────────── GitHub Pages 웹앱용 JSON 엔드포인트 ───────────────────────── */
/**
 * POST 본문(JSON, text/plain):
 * { key, id, version, policy, name, part, consent, research, answers[40], scores, lead, submittedAt }
 * 응답: { ok:true, id, saved:true, duplicate:bool, scores, n, lead, withdraw }
 */
function doPost(e){
  try {
    const raw = e && e.postData && e.postData.contents;
    if (!raw) throw Error('빈 요청');
    let p;
    try { p = JSON.parse(raw); } catch (err) { throw Error('JSON 형식 오류'); }

    const props = PropertiesService.getScriptProperties();
    if (String(props.getProperty('WEB_OPEN') || 'YES').toUpperCase() !== 'YES') throw Error('현재 접수가 닫혀 있습니다.');

    const key = String(p.key || 'BUNDANG-2026-12-27');
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(key)) throw Error('행사 코드 오류');
    if (p.policy !== POLICY) throw Error('검사 버전이 맞지 않습니다. 화면을 새로고침해 주세요.');
    if (p.consent !== true) throw Error('개인정보 수집·이용 동의가 필요합니다.');

    const name = String(p.name || '').trim();
    const part = String(p.part || '').trim();
    if (!name || name.length > 80) throw Error('이름을 확인해 주세요.');
    if (!part || part.length > 80) throw Error('소속을 확인해 주세요.');
    if (WEB_PARTS.indexOf(part) < 0) throw Error('소속 값이 올바르지 않습니다.');

    const id = String(p.id || '');
    if (!/^[a-f0-9]{48}$/.test(id)) throw Error('응답 ID 오류');

    /* 점수는 서버에서 다시 계산합니다(클라이언트 값은 신뢰하지 않음). */
    const x = score_(p.answers);
    const r = save_({
      key, id, name, part, audience: 'adult', answers: p.answers,
      days: Number(props.getProperty('WEB_DAYS') || 90),
      researchAllowed: String(props.getProperty('RESEARCH_ALLOWED') || 'YES').toUpperCase() === 'YES',
      research: p.research === true, withdrawPrefix: false, policy: p.policy
    });
    return json_({ok: true, id: 'FP3_' + id, saved: true, duplicate: r.duplicate, scores: x.scores, n: x.n, lead: x.lead, flags: x.flags, withdraw: r.withdraw});
  } catch (err) {
    return json_({ok: false, error: String(err && err.message || err)});
  }
}

function json_(obj){
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* 저장 공통 로직 — 중복 ID 는 기존 행을 돌려줍니다(재전송·새로고침 안전). */
function save_(o){
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const r = book_().getSheetByName(SHEET_RESP);
    const id = 'FP3_' + o.id;
    const hit = r.getRange(1, 1, Math.max(1, r.getLastRow()), 1).createTextFinder(id).matchEntireCell(true).findNext();
    if (hit) {
      const row = r.getRange(hit.getRow(), 1, 1, 13).getValues()[0];
      if (row[2] !== o.key) throw Error('응답 오류');
      return {duplicate: true, withdraw: row[12] || ''};
    }
    const opt = o.researchAllowed && o.research === true && !/^테스트/.test(o.name);
    const token = opt ? Utilities.getUuid() + Utilities.getUuid() : '';
    const now = new Date();
    const days = Math.min(Math.max(Number(o.days) || 90, 1), 90);
    r.appendRow([
      id, now, o.key, VERSION, "'" + o.name, "'" + o.part, o.audience,
      JSON.stringify(o.answers), JSON.stringify(score_(o.answers)),
      new Date(now.getTime() + days * 86400000), POLICY, opt ? 'YES' : 'NO', token
    ]);
    if (opt) {
      try {
        research_().getSheetByName('연구').appendRow([token, VERSION, o.audience, JSON.stringify(o.answers), new Date(now.getTime() + 365 * 86400000), POLICY]);
      } catch (err) {
        r.getRange(r.getLastRow(), 12, 1, 2).setValues([['NO','']]);
        return {duplicate: false, withdraw: ''};
      }
    }
    return {duplicate: false, withdraw: token};
  } finally {
    lock.releaseLock();
  }
}

/* 보관 기간이 지난 응답 삭제 — 매일 새벽 자동 실행 */
function purgeExpired(){
  let lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    [[book_().getSheetByName(SHEET_RESP), 9], [research_().getSheetByName('연구'), 4]].forEach(([r, k]) => {
      let v = r.getDataRange().getValues();
      for (let i = v.length - 1; i >= 1; i--) if (v[i][k] instanceof Date && v[i][k].getTime() <= Date.now()) r.deleteRow(i + 1);
    });
  } finally { lock.releaseLock(); }
}

/* 웹앱 POST 자체 점검 — 편집기에서 실행해 'PASS' 가 나오면 정상 */
function selfTestPost(){
  const answers = items_().map(x => x.t === 0 ? 5 : 1);
  const res = doPost({postData: {contents: JSON.stringify({
    key: 'SELFTEST', id: 'a'.repeat(48), version: VERSION, policy: POLICY,
    name: '테스트', part: '기타·스태프', consent: true, research: false, answers
  })}});
  const out = JSON.parse(res.getContent());
  if (!out.ok) throw Error('POST 실패: ' + out.error);
  if (out.scores[0] !== 5) throw Error('채점 불일치: ' + JSON.stringify(out.scores));
  purgeTestRows_('FP3_' + 'a'.repeat(48));
  return 'PASS';
}

function purgeTestRows_(id){
  const r = book_().getSheetByName(SHEET_RESP);
  const hit = r.getRange(1, 1, Math.max(1, r.getLastRow()), 1).createTextFinder(id).matchEntireCell(true).findNext();
  if (hit) r.deleteRow(hit.getRow());
}

/* 설치 검증 — setupSignature 가 호출 */
function selfTest(){
  let eq = (a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw Error('검증 실패'); };
  eq(new Set(items_().map(x => x.text)).size, 40);
  eq(score_(Array(40).fill(3)).scores, [3,3,3,3]);
  for (let t = 0; t < 4; t++) eq(score_(items_().map(x => x.t === t ? 5 : 1)).lead, [TYPES[t]]);
  eq(score_(Array(40).fill(0)).scores, [null,null,null,null]);
  return 'PASS';
}
