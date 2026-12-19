window.minuteIcons={
videos:'M4 5h16v14H4z M10 9l5 3-5 3z',
news:'M4 4h16v16H4z M8 8h8M8 12h8M8 16h5',
ai:'M12 2v4M12 18v4M2 12h4M18 12h4M6 6l3 3M15 15l3 3M6 18l3-3M15 9l3-3M12 9l3 3-3 3-3-3z',
prompts:'M4 5h16v12H9l-5 3zM8 9h8M8 13h5',
tips:'M9 18h6M9 22h6M9 15c0-3-4-3-4-8a7 7 0 0 1 14 0c0 5-4 5-4 8z',
learn:'M3 5q5-2 9 2q4-4 9-2v14q-5-2-9 2q-4-4-9-2zM12 7v14',
saved:'M6 3h12v18l-6-4-6 4z',
phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2M10 5h4m-3 14h2',
photo:'M3 5h18v14H3zM3 16l6-6 5 5 3-3 4 4M16 8h.1',
security:'M12 2l9 4v6q-1 7-9 10-8-3-9-10V6zM8 12l3 3 5-6',
apps:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
user:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-2a8 8 0 0 1 16 0v2',
sun:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2',
moon:'M21 14a9 9 0 0 1-11-11 9 9 0 1 0 11 11',
share:'M12 16V3m-5 5 5-5 5 5M5 12v8h14v-8',
search:'M15 15l5 5M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14',
arrow:'M9 5l7 7-7 7',
globe:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M2 12h20M12 2q-8 10 0 20M12 2q8 10 0 20',
bell:'M5 17h14l-2-4V9a5 5 0 0 0-10 0v4zM10 20h4'
};
window.makeIcon=function(name){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.classList.add('ico');const p=document.createElementNS(s.namespaceURI,'path');p.setAttribute('d',window.minuteIcons[name]||window.minuteIcons.news);s.append(p);return s};
window.iconText=function(node,name,label){node.replaceChildren(makeIcon(name),document.createTextNode(label));return node};
