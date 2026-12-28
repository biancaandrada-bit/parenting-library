"use strict";
window.FamilyTools = (() => {
  const names = {
    calm:["🍃 A pause","🍃 O pauză"], mood:["💛 How am I today?","💛 Cum sunt azi?"],
    cards:["💬 Conversation cards","💬 Carduri de conversație"], routines:["☀️ Easier routines","☀️ Rutine mai ușoare"]
  };
  const links = active => `<nav class="lc-tools" aria-label="${L("Family tools","Instrumente pentru familie")}">${Object.entries(names).map(([key,label]) =>
    `<a href="#/${key}" class="chip ${key === active ? "on" : ""}">${L(...label)}</a>`).join("")}</nav>`;
  const choice = (id, label, options, required = false) => `<label>${label}<select name="${id}" id="family-${id}" ${required ? "required" : ""}>${required ? '<option value="" selected disabled>—</option>' : ""}${options.map((x,i) =>
    `<option value="${i}">${L(...x)}</option>`).join("")}</select></label>`;
  const calmSteps = [
    [["First, make sure your child is safe. Feel your feet against the floor.","Mai întâi, asigură-te că cel mic e în siguranță. Simte podeaua sub tălpi."],
     ["Let your shoulders drop. Take three easy breaths at your own pace.","Relaxează umerii. Respiră de trei ori, în ritmul tău."],
     ["Name five things you see, four you can feel, three you hear, two you smell and one you taste. Skip any that don’t fit.","Numește cinci lucruri pe care le vezi, patru pe care le simți, trei sunete, două mirosuri și un gust. Sari peste ce nu ți se potrivește."],
     ["What would help you take the next small step? It’s okay to ask for help.","Ce te-ar ajuta să faci următorul pas mic? Poți cere sprijin."]],
    [["Get close and speak softly: “I’m right here.”","Apropie-te și spune încet: „Sunt aici.”"],
     ["Hum a familiar tune. Notice whether your child wants closeness or space.","Fredonează ceva cunoscut. Observă dacă cel mic vrea apropiere sau spațiu."],
     ["Pause and follow their cues. There’s no need to rush.","Fă o pauză și urmează semnalele copilului. Nu e nevoie să vă grăbiți."]],
    [["Offer a choice: “A hug or shall I sit next to you?”","Oferă o alegere: „Vrei o îmbrățișare sau să stau lângă tine?”"],
     ["If they want to play, pretend to smell a flower and gently blow a feather.","Dacă are chef de joacă, imaginați-vă că mirosiți o floare și suflați ușor într-un fulg."],
     ["Find three things of the same colour together.","Găsiți împreună trei lucruri de aceeași culoare."]],
    [["Ask: “Would you like quiet, or shall we try something together?”","Întreabă: „Vrei puțină liniște sau încercăm ceva împreună?”"],
     ["Take turns finding three things you can see, two sounds and one texture.","Pe rând, găsiți trei lucruri pe care le vedeți, două sunete și o textură."],
     ["When ready, each name one thing that might help now.","Când sunteți pregătiți, spuneți pe rând ce v-ar ajuta acum."]]
  ];
  const prompts = [
    [["What would a fair night shift look like for us?","Cum ar arăta pentru noi o împărțire echitabilă a nopților?"],
     ["Which tradition from your childhood would you keep?","Ce tradiție din copilărie ai păstra?"],
     ["What do we want visitors to ask before they do?","Pentru ce am vrea ca musafirii să ne ceară acordul?"],
     ["Which invisible task can I take over this week?","Ce sarcină care trece neobservată pot prelua săptămâna asta?"],
     ["How do we signal that one of us needs a break?","Cum ne semnalăm că unul dintre noi are nevoie de o pauză?"],
     ["What could we do together in ten quiet minutes?","Ce ne-ar plăcea să facem împreună în zece minute de liniște?"]],
    [["Which animal would you like to be today?","Ce animal ai vrea să fii azi?"],["What made you giggle?","Ce te-a făcut să chicotești?"],
     ["Can you show me how your favourite toy feels?","Îmi arăți cum se simte jucăria ta preferată?"],["What shall we play together tomorrow?","Ce să ne jucăm mâine împreună?"]],
    [["What was the best part of today? What was hard?","Ce ți-a plăcut cel mai mult azi? Ce a fost greu?"],
     ["Who made you feel included this week?","Cine te-a făcut să te simți parte din grup săptămâna asta?"],
     ["When would you like me to just listen?","Când ai vrea doar să te ascult?"],["What family rule would you change and why?","Ce regulă din familie ai schimba și de ce?"]]
  ];
  const routines = [
    [["🚿 Wash up","🚿 Ne spălăm"],["👕 Get dressed","👕 Ne îmbrăcăm"],["🥣 Breakfast","🥣 Luăm micul dejun"],["🪥 Brush teeth","🪥 Ne spălăm pe dinți"],["🎒 Bag and shoes","🎒 Ghiozdan și pantofi"]],
    [["⏳ Tell them what comes next","⏳ Spunem ce urmează"],["🧸 Pick one last turn","🧸 Alegem o ultimă tură"],["🧺 Put toys away together","🧺 Strângem împreună"],["🤝 Choose how to start the next activity","🤝 Alegem cum începem activitatea următoare"]],
    [["🧸 Tidy up","🧸 Strângem jucăriile"],["🪥 Brush teeth","🪥 Ne spălăm pe dinți"],["🌙 Pyjamas","🌙 Pijamale"],["📖 A story","📖 O poveste"],["✨ Good night","✨ Noapte bună"]]
  ];
  const stage = [["Pregnancy","Sarcină"],["After birth","După naștere"],["Parenting","Viața de părinte"]];
  const fields = {
    stage:[["Stage","Etapă"],stage],
    mood:[["How do I feel?","Cum mă simt?"],[["Struggling","Îmi e greu"],["So-so","Așa și așa"],["Good","Bine"],["Great","Foarte bine"]]],
    energy:[["Energy","Energie"],[["Low","Puțină"],["Some","Moderată"],["Plenty","Multă"]]],
    sleep:[["Sleep","Somn"],[["Too little","Prea puțin"],["Interrupted","Întrerupt"],["Restful","Odihnitor"]]],
    support:[["Support","Sprijin"],[["I need more","Am nevoie de mai mult"],["Some","Am primit puțin"],["Enough","Suficient"]]]
  };
  const entries = () => store.get("familyJournal", []);
  function journal() {
    const history = entries().map((item,i) => `<details class="box"><summary>${esc(new Date(item.time).toLocaleString(LANG))} · ${L(...fields.mood[1][item.mood])}</summary>
      ${Object.entries(fields).map(([key,[label,values]]) => `<p>${L(...label)}: ${L(...values[item[key]])}</p>`).join("")}
      <p class="lc-line">${esc(item.note)}</p><button class="chip" data-delete-entry="${i}">${L("Delete","Șterge")}</button></details>`).join("");
    return `<p>${L("Saved only in this browser. Not shared or included in your regular backup.","Salvat doar în acest browser. Nu se distribuie și nu intră în copia de siguranță obișnuită.")}</p>
      <form id="familyJournal" autocomplete="off">${Object.entries(fields).map(([key,[label,values]]) =>
        choice(key,L(...label),values,true)).join("")}
      <label>${L("A note to myself (optional)","O notiță pentru mine (opțional)")}<textarea name="note" maxlength="2000" rows="3"></textarea></label>
      <button class="btn">${L("Save check-in","Salvează în jurnal")}</button></form>
      <h2>${L("My journal","Jurnalul meu")} · ${entries().length}</h2>${history}`;
  }
  const options = {
    calm:[["Just me","Pentru mine"],["Together · 0–2","Împreună · 0–2 ani"],["Together · 3–5","Împreună · 3–5 ani"],["Together · 6+","Împreună · 6+ ani"]],
    cards:[["Between parents","Între părinți"],["Parent & child · 3–5","Părinte și copil · 3–5 ani"],["Parent & child · 6+","Părinte și copil · 6+ ani"]],
    routines:[["Morning","Dimineața"],["Changing activities","Schimbarea activității"],["Bedtime","Seara"]]
  };
  function content(tab, group, i) {
    const list = {cards:prompts, calm:calmSteps, routines}[tab][group];
    if (tab === "routines") return `<progress max="${list.length}" value="0"></progress>
      ${list.map(row=>`<label class="box"><input type="checkbox"> ${L(...row)}</label>`).join("")}
      <button class="chip" data-step="0">${L("Reset","Reia")}</button>`;
    const last = i === list.length - 1;
    return `<p class="muted">${i+1} / ${list.length}</p><p class="lc-prompt">${L(...list[i])}</p>
      <div class="row">${i ? `<button class="chip" data-step="${i-1}">${L("Previous","Înapoi")}</button>` : ""}
      <button class="btn" data-step="${last ? 0 : i+1}">${last ? L("Start again","Reia") : L("Next","Mai departe")}</button></div>`;
  }
  function page(tab) {
    return `${links(tab)}<section class="box lc-panel" data-family="${tab}"><h1>${L(...names[tab])}</h1>
      ${tab === "mood" ? journal() : choice("group",L("Choose","Alege"),options[tab]) +
        `<div id="familyContent" aria-live="polite">${content(tab,0,0)}</div>`}</section>`;
  }
  function step(i) {
    $("#familyContent").innerHTML = content($("[data-family]").dataset.family, +$("#family-group").value, i);
  }
  document.addEventListener("change", e => {
    if (e.target.id === "family-group") step(0);
    if (e.target.matches("#familyContent input")) $("#familyContent progress").value = document.querySelectorAll("#familyContent input:checked").length;
  });
  document.addEventListener("click", e => {
    const data = e.target.dataset;
    if (data.step !== undefined && e.target.closest("#familyContent")) step(+data.step);
    if (data.deleteEntry !== undefined && confirm(L("Delete this check-in?","Ștergi această însemnare?"))) {
      store.set("familyJournal", entries().filter((_,i)=>i !== +data.deleteEntry));
      route(true);
    }
  });
  document.addEventListener("submit", e => {
    if (e.target.id !== "familyJournal") return;
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    store.set("familyJournal", [{...data,time:Date.now()}, ...entries()]);
    route(true);
    $(".lc-panel details").scrollIntoView({block:"center"});
  });
  return {links, page, has:tab=>Object.hasOwn(names,tab)};
})();
