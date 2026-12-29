/* ---------- 特殊回路「演算力支援」 ----------
   期間データの support:{name,effect,text,need,limit} がある期だけ有効（S3-1〜）。
   疲労度を消費していない限定★5を need 人選び、全疲労度を消費してチームにバフを付ける。1期 limit チームまで。
   限定★5 = rank 5 かつ data.json で standard:true（恒常・漂泊者）でないキャラ。 */
const support = () => period()?.support || null;
const supOf = t => support() ? t.sup : [];
const isSupporting = id => teams().some(t => supOf(t).includes(id));
const supLeft = () => Math.max(0, support().limit - teams().filter(t => t.sup.length).length);

/** team の支援に選べない理由（選べるなら ""）。team 自身の現在の支援枠は消費に数えない */
function supBlockReason(c, team) {
  if (teams().some(t => t !== team && supOf(t).includes(c.id))) return "他チームの支援";
  if (teams().some(t => t.members.includes(c.id))) return "編成済み";
  return "";
}

/* --- 配置エリアの支援欄 --- */
function supRowHtml(t) {
  const s = support(); if (!s) return "";
  if (t.sup.length) return `<div class="trot"><button class="rotbtn supbtn" data-act="sup-edit" title="${esc(s.name)}: ${esc(t.sup.map(charName).join("・"))}" aria-label="${esc(s.name)}を変更（${esc(t.sup.map(charName).join("・"))}）">${t.sup.map(id => miniIcon(id)).join("")}<span>${esc(s.name)} ${esc(s.effect)}</span></button><button class="small ghost" data-act="sup-del" title="${esc(s.name)}を外す" aria-label="${esc(s.name)}を外す">×</button></div>`;
  return supLeft() ? `<div class="trot"><button class="supadd" data-act="sup-edit">＋ ${esc(s.name)}（${esc(s.effect)}）</button></div>` : "";
}

/* --- 協力共鳴者の選択 --- */
function openSupportModal(teamId) {
  const s = support(), team = teamById(teamId); if (!s || !team) return;
  if (!team.sup.length && !supLeft()) { toast(`${s.name}は${s.limit}回までです`); return; }
  const list = CHARACTERS.filter(c => c.rank === 5 && !c.standard && isOwned(c.id) && (!c.upcoming || state.ui.showUpcoming));
  const draft = new Set(team.sup.filter(id => { const c = charById(id); return list.includes(c) && !supBlockReason(c, team); }));
  const card = c => {
    const why = supBlockReason(c, team);
    return `<div class="supcell${why ? " ng" : ""}">${cardHtml(c, { cls: draft.has(c.id) ? "own" : "" })}${why ? `<small>${why}</small>` : ""}</div>`;
  };
  const m = openModal(`${s.name}（${teamLabel(team, teams().indexOf(team))}）`, `
    <div class="kv" style="margin-bottom:8px;color:var(--muted)">${esc(s.text)}選んだ${s.need}人は疲労度をすべて消費し、この期の他のチームでは使えなくなります。<b id="sup-n" aria-live="polite"></b></div>
    <div class="ownergrid">${list.map(card).join("") || `<div class="empty" style="grid-column:1/-1">対象の限定★5がいません</div>`}</div>`,
    `<button data-clear>選択を解除</button><span class="sp"></span><button class="primary" data-save>決定</button>`);
  const upd = () => {
    $("#sup-n", m).textContent = `選択 ${draft.size}/${s.need}`;
    $("[data-save]", m).disabled = draft.size !== s.need;
    $$(".ownergrid .card", m).forEach(el => el.classList.toggle("own", draft.has(el.dataset.id)));
  };
  upd();
  m.addEventListener("click", e => {
    const el = e.target.closest(".ownergrid .card");
    if (el) {
      const id = el.dataset.id, c = charById(id), why = supBlockReason(c, team);
      if (why) { toast(`${c.name} は選べません（${why}）`); return; }
      if (draft.has(id)) draft.delete(id);
      else if (draft.size >= s.need) { toast(`選べるのは${s.need}人までです`); return; }
      else draft.add(id);
      upd(); return;
    }
    if (e.target.closest("[data-clear]")) { draft.clear(); upd(); return; }
    if (e.target.closest("[data-save]") && draft.size === s.need) {
      pushUndo(); team.sup = [...draft]; closeModal(); commit(); toast(`${s.name}を設定しました`, undoAction());
    }
  });
}
