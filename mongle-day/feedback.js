// This is the public Supabase publishable key. The RPC only accepts submissions.
const key = 'sb_publishable_o0hDeX8fKDH88jktrEno9A_fROR1ZDH';
const labels = {
  ko: ['피드백 보내기','어떤 의견인가요?','불편한 점','기능 제안','기타','만족도 (선택)','선택 안 함','의견','개인정보나 연락처는 적지 마세요. 입력한 내용은 서비스 개선과 문의 처리에 사용합니다.','보내기','보내는 중…','의견을 받았어요. 고맙습니다!','전송하지 못했어요. 연결을 확인한 뒤 다시 시도해 주세요.','닫기','의견을 입력해 주세요.'],
  en: ['Send feedback','Topic','Problem','Suggestion','Other','Satisfaction (optional)','Skip','Comments','Leave out personal and contact details. We use responses for support and improvements.','Send','Sending…','Thank you for your feedback!','Could not send. Check your connection and try again.','Close','Please enter your feedback.'],
  ja: ['フィードバックを送る','種類','不具合','機能の提案','その他','満足度（任意）','未選択','ご意見','個人情報や連絡先は入力しないでください。回答はお問い合わせ対応とサービス改善に使用します。','送信','送信中…','ご意見ありがとうございます。','送信できませんでした。接続を確認して再度お試しください。','閉じる','ご意見を入力してください。'],
  'zh-Hant': ['傳送意見回饋','類型','問題','功能建議','其他','滿意度（選填）','略過','意見','請勿填寫個人資料或聯絡方式。回覆僅用於處理問題與改善服務。','送出','傳送中…','感謝您的意見！','傳送失敗，請確認網路後重試。','關閉','請輸入意見。']
};

export function mountFeedback(host, lang, product, close) {
  const [title,topic,bug,idea,other,score,skip,comments,hint,send,busy,done,fail,cancel,empty] = labels[lang] || labels.en;
  host.innerHTML = `<style>
  .survey {color:var(--ink,inherit);text-align:left;font:16px/1.5 system-ui;display:grid;gap:14px;padding:12px 0}
  .survey h2,.survey p{margin:0}.survey small{font-size:13px;opacity:.8}
  .survey select,.survey textarea,.survey button{display:block;font:inherit;box-sizing:border-box;color:inherit;background:var(--soft,#8881);border:1px solid #8885;padding:10px;border-radius:12px;width:100%;margin-top:4px}
  .survey textarea{height:116px;resize:vertical}.survey button{cursor:pointer;text-align:center}
  .survey [type=submit]{background:#4953aa;color:white;border:none;font-weight:600}
  .survey fieldset{display:grid;gap:12px;min-width:0;margin:0;border:none;padding:0}
  .survey fieldset:disabled{opacity:.6}.survey [hidden],.survey p:empty{display:none}
  </style><form class="survey">
  <h2>${title}</h2><fieldset>
  <label>${topic}<select name="topic"><option value="other">${other}</option><option value="bug">${bug}</option><option value="idea">${idea}</option></select></label>
  <label>${score}<select name="score"><option value="">${skip}</option>${[1,2,3,4,5].map(i=>`<option value="${i}">${i} / 5</option>`).join('')}</select></label>
  <label>${comments}<textarea required maxlength="1000" name="message"></textarea></label>
  <small>${hint}</small><button type="submit">${send}</button></fieldset>
  <p role="status" tabindex="-1"></p><button type="button">${cancel}</button></form>`;
  const form = host.querySelector('form');
  const fields = form.querySelector('fieldset');
  const status = form.querySelector('p');
  form.querySelector('[type=button]').onclick = close;
  form.onsubmit = async event => {
    event.preventDefault();
    if (fields.disabled) return;
    const data = new FormData(form);
    const message = data.get('message').trim();
    if (!message) { status.textContent = empty; form.elements.message.focus(); return; }
    fields.disabled = true;
    status.textContent = busy;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch('https://hftoqdpaxxnhepwkynvq.supabase.co/rest/v1/rpc/submit_feedback', {
        method:'POST', headers:{apikey:key,'Content-Type':'application/json'}, signal:controller.signal,
        body:JSON.stringify({p_product:product,p_category:data.get('topic'),p_rating:Number(data.get('score'))||null,p_message:message})
      });
      if (!res.ok) throw Error();
      form.reset();
      fields.hidden = true;
      status.textContent = done;
    } catch {
      fields.disabled = false;
      status.textContent = fail;
    } finally {
      clearTimeout(timer);
      if (status.isConnected) status.focus();
    }
  };
}
const trigger = document.querySelector('[data-survey-product]');
if (trigger) {
  const pane = document.createElement('div');
  trigger.after(pane);
  trigger.onclick = () => {
    mountFeedback(pane, document.documentElement.lang, trigger.dataset.surveyProduct, () => {
      pane.replaceChildren(); trigger.hidden = false; trigger.focus();
    });
    trigger.hidden = true;
    pane.querySelector('select').focus();
  };
}
