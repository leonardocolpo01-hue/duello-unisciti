/* ===== ICONE DEL GIOCO =====  disegnate apposta: linea da 2px su griglia 24, con un tocco pieno (class f) */
const ICO={
  gioca:'<rect x="2.5" y="7" width="19" height="11.5" rx="5.5"/><path d="M7.5 10.5v4.5M5.2 12.8h4.6"/><circle class="f" cx="15.2" cy="14.2" r="1.3"/><circle class="f" cx="18" cy="11.3" r="1.3"/>',
  coppa:'<path d="M7 4h10v5.5a5 5 0 0 1-10 0z"/><path d="M7 5.5H3.8c0 3 1.2 4.8 3.6 5.2M17 5.5h3.2c0 3-1.2 4.8-3.6 5.2M12 14.5V18"/><path class="f" d="M7.5 20.5c0-1.6 1.2-2.5 2.6-2.5h3.8c1.4 0 2.6.9 2.6 2.5z"/>',
  opzioni:'<path d="M4 7h7M17 7h3M4 17h3M13 17h7"/><circle class="f" cx="14" cy="7" r="2.6"/><circle class="f" cx="10" cy="17" r="2.6"/>',
  bolt:'<path class="f" d="M13.8 2.5 5.5 13.6h5.2L9.4 21.5l8.4-11.4h-5.3z"/>',
  telefono:'<rect x="6.5" y="2.5" width="11" height="19" rx="2.6"/><path d="M10.5 18.6h3"/>',
  collega:'<rect x="2.5" y="8" width="7.5" height="13" rx="2"/><rect x="14" y="3" width="7.5" height="13" rx="2"/><path d="M12 19.5h4.5M12 4.5H7.5" stroke-dasharray="1.5 2.5"/>',
  solo:'<circle class="f" cx="12" cy="7.5" r="3.8"/><path d="M4.8 20.5c.5-4.2 3.3-6.3 7.2-6.3s6.700 2.100 7.200 6.300z"/>',
  gruppo:'<circle class="f" cx="8.500" cy="8" r="3.300"/><path d="M2.500 19.500c.4-3.700 2.700-5.500 6-5.500s5.600 1.800 6 5.500z"/><path d="M15 5.200a3 3 0 1 1 1 5.700M17.300 14.300c2.400.4 3.900 2.100 4.200 5.200"/>',
  entra:'<path d="M13 3.500h4.500a2.500 2.500 0 0 1 2.500 2.500v12a2.500 2.500 0 0 1-2.500 2.500H13"/><path d="M3.500 12h10.500M10 7.500 14.500 12 10 16.500"/>',
  indietro:'<path d="M15 4.500 7.500 12l7.500 7.500"/>', avanti:'<path d="M9 4.500 16.500 12 9 19.500"/>',
  chiudi:'<path d="M5.500 5.500l13 13M18.500 5.500l-13 13"/>', ok:'<path d="M4 12.800 9.500 18 20 6.500"/>',
  orologio:'<circle cx="12" cy="13.500" r="7.500"/><path d="M12 9.500v4l2.600 1.800M9.500 2.800h5"/>',
  clessidra:'<path d="M6 3h12M6 21h12M7.500 3c0 5 3 6.500 4.500 9-1.500 2.500-4.500 4-4.500 9M16.500 3c0 5-3 6.500-4.500 9 1.500 2.500 4.500 4 4.500 9"/><path class="f" d="M9 19.500c.5-1.800 1.800-2.800 3-3.700 1.200.9 2.500 1.900 3 3.700z"/>',
  forbici:'<circle cx="6" cy="6.500" r="2.800"/><circle cx="6" cy="17.500" r="2.800"/><path d="M8.300 8 20.500 17M8.300 16 20.500 7"/>',
  pubblico:'<path d="M4 20v-7M9.300 20V7M14.700 20v-9.500M20 20V4"/><path d="M2 20h20"/>',
  cambia:'<path d="M4 9.500h13.500M14 5.500l4 4-4 4"/><path d="M20 15.500H6.500M10 12l-4 3.700 4 3.800" opacity=".6"/>',
  lente:'<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500 21 21"/>',
  audio:'<path class="f" d="M3.500 9.500v5h3.800L12 19V5L7.300 9.500z"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.300a8 8 0 0 1 0 11.400"/>',
  muto:'<path class="f" d="M3.500 9.500v5h3.800L12 19V5L7.300 9.500z"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>',
  elenco:'<rect x="4.500" y="4" width="15" height="17" rx="2.500"/><path d="M9 2.800h6v2.600H9zM8.500 10.500h7M8.500 15h4.500"/>',
  libri:'<path d="M4 4h4.500v16H4zM8.500 4H13v16H8.500z"/><path d="m13.500 5.500 4.300-1.100 3.700 14.900-4.300 1.100z"/>',
  mondo:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-4.500 5-4.500 13 0 18M12 3c4.500 5 4.500 13 0 18"/>',
  robot:'<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M1.800 13v3M22.200 13v3M9.500 16.500h5"/><circle class="f" cx="12" cy="3.200" r="1.500"/><circle class="f" cx="9" cy="12.700" r="1.400"/><circle class="f" cx="15" cy="12.700" r="1.400"/>',
  lucchetto:'<rect x="4.500" y="10.500" width="15" height="10.500" rx="2.500"/><path d="M8 10.500V7.500a4 4 0 0 1 8 0v3"/><circle class="f" cx="12" cy="15.700" r="1.600"/>',
  piu:'<path d="M12 4.500v15M4.500 12h15"/>',
  pacchetti:'<path d="M3.500 8 12 3.500 20.500 8v8.500L12 21l-8.500-4.500z"/><path d="M3.500 8 12 12.500 20.500 8M12 12.500V21"/>',
  stella:'<path class="f" d="m12 2.800 2.800 5.900 6.400.8-4.700 4.400 1.200 6.400L12 17.200l-5.700 3.100 1.200-6.400L2.800 9.500l6.400-.8z"/>',
  avviso:'<path d="M12 3.500 22 20.500H2z"/><path d="M12 10v4.500M12 17.200v.3"/>',
  // modalità
  quiz:'<path d="M4 3.500h16v12.500h-7L8 20.500V16H4z"/><path d="M9.700 7.900a2.400 2.400 0 1 1 3.500 2.200c-.8.4-1.200.8-1.200 1.500M12 13.500v.1"/>',
  scalata:'<path d="M2.500 20.500h4.800v-4.200h4.800v-4.200h4.700V8h4.700"/><path class="f" d="M17.800 7.500V1.800l4.200 1.900-4.200 1.900z"/>',
  parola:'<rect x="1.800" y="7.500" width="6" height="9" rx="1.600"/><rect class="f" x="9" y="7.500" width="6" height="9" rx="1.600"/><rect x="16.200" y="7.500" width="6" height="9" rx="1.600" stroke-dasharray="2 2"/><path d="M9.500 20h5"/>',
  buzzer:'<path class="f" d="M5 14.500a7 7 0 0 1 14 0z"/><path d="M3 18.500h18M12 4.500V2.500M5.200 6.700 3.800 5.300M18.800 6.700l1.400-1.400"/>',
  vf:'<path d="M2.500 8.500 5.800 12l5-7"/><path d="m14.500 13 6 6.500M20.500 13l-6 6.500"/><path d="M18.500 3 5.500 21" opacity=".45"/>',
  // materie
  matematica:'<path d="M4 6.500h6M7 3.500v6M14.500 6.500h6M5 15l4.500 4.500M9.500 15 5 19.500M14.500 15.700h6M14.500 19h6"/>',
  tecnologia:'<rect x="6" y="6" width="12" height="12" rx="2"/><rect class="f" x="9.500" y="9.500" width="5" height="5" rx="1"/><path d="M9 6V2.800M15 6V2.800M9 21.200V18M15 21.200V18M6 9H2.800M6 15H2.800M21.200 9H18M21.200 15H18"/>',
  scienze:'<path d="M9 3h6M10 3v6.200L4.300 18.500A1.700 1.700 0 0 0 5.800 21h12.400a1.700 1.700 0 0 0 1.500-2.500L14 9.200V3"/><path class="f" d="M8 15h8l2.300 4H5.700z"/>',
  medicina:'<path d="M12 20.500C5 15.500 2.500 12 2.500 8.500a4.700 4.700 0 0 1 9.500-1.400 4.700 4.700 0 0 1 9.500 1.400c0 3.500-2.500 7-9.500 12z"/><path d="M5.500 12h3.200l1.600-3 2.600 5.200 1.500-2.200h4"/>',
  storia:'<path class="f" d="M12 2.500 21.500 8h-19z"/><path d="M5.500 10.500v7M10 10.500v7M14 10.500v7M18.500 10.500v7M3 20.500h18"/>',
  geografia:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-5 5.500-5 12.500 0 18M12 3c5 5.500 5 12.500 0 18"/>',
  filosofia:'<path d="M8.500 17.500c0-2.500-3-3.700-3-8a6.500 6.500 0 0 1 13 0c0 4.300-3 5.500-3 8z"/><path d="M9.500 21h5"/><path class="f" d="m12 6 1.100 2.400 2.400 1.100-2.400 1.100L12 13l-1.100-2.400-2.400-1.100 2.400-1.100z"/>',
  lettere:'<path d="M12 6.500C9.500 4.500 6 4 2.500 4.500v14c3.500-.5 7 0 9.500 2 2.500-2 6-2.500 9.500-2v-14C18 4 14.500 4.500 12 6.500zM12 6.500v14"/>',
  lingue:'<path d="M2.500 4h11v8.500H8l-3 3v-3H2.500z"/><path class="f" d="M16 9h5.500v8.500H19v3l-3-3h-6V15h6z"/>',
  arte:'<path d="M12 3a9 9 0 1 0 0 18c1.700 0 2.200-1.200 1.500-2.500-.9-1.700.2-3.500 2-3.500H18c1.800 0 3-1.300 3-3.300C21 6.800 17 3 12 3z"/><circle class="f" cx="7.500" cy="11" r="1.300"/><circle class="f" cx="11" cy="7.300" r="1.300"/><circle class="f" cx="15.800" cy="8.300" r="1.300"/>',
  musica:'<path d="M9 17.500V5l11-2v12.500"/><circle class="f" cx="6.300" cy="17.800" r="2.900"/><circle class="f" cx="17.300" cy="15.800" r="2.900"/>',
  cinema:'<rect x="3" y="10" width="18" height="10.500" rx="2"/><path d="M3 10 2.300 6.600 19.900 3l.8 3.500L3 10zM7.500 5.700 9.700 8.500M13 4.500l2.200 2.900"/><path class="f" d="m10.300 12.800 4.500 2.500-4.500 2.500z"/>',
  sport:'<circle cx="12" cy="12" r="9"/><path class="f" d="m12 8 3.800 2.800-1.500 4.400H9.700l-1.500-4.400z"/><path d="M12 8V3.200M15.800 10.800l4.700-1.500M14.300 15.200l2.900 4M9.700 15.200l-2.900 4M8.200 10.800 3.500 9.300"/>',
  cultura:'<path d="M9 3h6M10 3v3.500C6.500 8 5.500 11 6.500 14c.7 2.200 2.500 4 3 6.500h5c.5-2.500 2.300-4.300 3-6.500 1-3 0-6-3.500-7.500V3"/><path d="M9.700 4.500C5 4 3.500 7.500 6.300 10M14.300 4.500C19 4 20.500 7.500 17.700 10M7 13h10"/>'
};
const I=(n,s)=>`<svg class="ic" ${s?`style="width:${s}px;height:${s}px"`:''} viewBox="0 0 24 24" aria-hidden="true">${ICO[n]||''}</svg>`;
/* illustrazioni grandi delle modalità */
const ARTE={
  quiz:'<path d="M58 14h84a16 16 0 0 1 16 16v44a16 16 0 0 1-16 16h-30l-22 20V90H58a16 16 0 0 1-16-16V30a16 16 0 0 1 16-16z" fill="#fff"/><path d="M88 42a12.500 12.500 0 1 1 18.500 11c-4.500 2.500-6.500 5-6.500 9.500" fill="none" stroke="#5b3fe0" stroke-width="8" stroke-linecap="round"/><circle cx="100" cy="76" r="5" fill="#5b3fe0"/><g fill="#7c5cff"><rect x="22" y="122" width="74" height="16" rx="8"/><rect x="104" y="122" width="74" height="16" rx="8" fill="#ffd166"/><rect x="22" y="144" width="74" height="16" rx="8"/><rect x="104" y="144" width="74" height="16" rx="8"/></g>',
  scalata:'<g><rect x="16" y="130" width="34" height="30" rx="5" fill="#8a5a0a"/><rect x="50" y="108" width="34" height="52" rx="5" fill="#b47410"/><rect x="84" y="86" width="34" height="74" rx="5" fill="#d98b12"/><rect x="118" y="64" width="34" height="96" rx="5" fill="#f5a623"/><rect x="152" y="42" width="34" height="118" rx="5" fill="#ffc55c"/></g><path d="M169 42V6" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M169 8l-32 11 32 11z" fill="#ef476f"/><circle cx="101" cy="48" r="10" fill="#fff"/><path d="M101 60v14M101 74l-9 11M101 74l10 10M101 64l14-9M101 64l-12 6" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/>',
  parola:'<g font-family="system-ui,Roboto,sans-serif" font-weight="800" font-size="34" text-anchor="middle"><g transform="rotate(-5 40 62)"><rect x="17" y="34" width="46" height="56" rx="9" fill="#fff"/><text x="40" y="74" fill="#0b5566">S</text></g><rect x="70" y="34" width="46" height="56" rx="9" fill="#fff"/><text x="93" y="74" fill="#0b5566">A</text><g transform="rotate(4 146 62)"><rect x="123" y="34" width="46" height="56" rx="9" fill="#ffd166"/><path d="M146 48v28" stroke="#0b5566" stroke-width="5" stroke-linecap="round"/></g></g><g fill="none" stroke="#43cfe3" stroke-width="4" stroke-dasharray="7 7"><rect x="44" y="104" width="46" height="52" rx="9"/><rect x="99" y="104" width="46" height="52" rx="9"/></g>',
  buzzer:'<g stroke="#ffd166" stroke-width="7" stroke-linecap="round"><path d="M100 30V10M56 42 42 27M144 42l14-15M30 76 11 70M170 76l19-6"/></g><path d="M48 116a52 52 0 0 1 104 0z" fill="#ff5d83"/><path d="M66 104a35 35 0 0 1 24-29" stroke="#ffc2d0" stroke-width="7" stroke-linecap="round" fill="none"/><rect x="34" y="116" width="132" height="18" rx="7" fill="#fff"/><path d="M26 134h148l8 22a4 4 0 0 1-4 5H22a4 4 0 0 1-4-5z" fill="#a3274d"/>',
  vf:'<g transform="rotate(-9 62 84)"><rect x="18" y="36" width="82" height="100" rx="14" fill="#fff"/><path d="M38 88l16 17 27-36" stroke="#16a34a" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g><g transform="rotate(9 138 84)"><rect x="100" y="36" width="82" height="100" rx="14" fill="#ff6b6b"/><path d="M125 70l32 32M157 70l-32 32" stroke="#fff" stroke-width="13" stroke-linecap="round" fill="none"/></g><path d="M108 4 78 82h20l-10 74 38-90h-21l14-62z" fill="#ffd166" stroke="#10402a" stroke-width="6" stroke-linejoin="round"/>'
};
const arte=k=>`<svg viewBox="0 0 200 166" aria-hidden="true">${ARTE[k]}</svg>`;
document.querySelectorAll('[data-i]').forEach(e=>{e.innerHTML=I(e.dataset.i);});
