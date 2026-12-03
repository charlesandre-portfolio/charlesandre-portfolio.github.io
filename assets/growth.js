(() => {
  const games = [{"id":"hole","annual":{"2018":85436391,"2019":54638009,"2020":38935073,"2021":24496595,"2022":40718226,"2023":42500696,"2024":83465647,"2025":136129582,"2026":89160366}},{"id":"mob-control","annual":{"2021":16128283,"2022":26800753,"2023":69655570,"2024":77132967,"2025":78701126,"2026":99206048}},{"id":"block-jam","annual":{"2022":234240,"2023":4715205,"2024":8418443,"2025":4352054,"2026":544069}}];
  const format = value => (value / 1000000).toFixed(value < 20000000 ? 1 : 0) + 'M';
  const experience=document.querySelector('.experience-facts');
  if(experience){for(const [value,label] of [['30+','mobile games'],['10,000+','creatives produced']]){const item=document.createElement('p');const number=document.createElement('strong');number.textContent=value;item.append(number,' '+label);experience.append(item)}}
  const skills=document.querySelector('.cv-skills');if(skills){const cv=document.createElement('a');cv.href='Charles-Andre-CV.pdf';cv.download='Charles-Andre-CV.pdf';cv.className='cv-download';cv.textContent='Download CV';skills.after(cv)}
  const stores = [['mob-title','1562817072'],['block-title','1618805694'],['hole-title','1389111413']];
  for (const [heading,id] of stores) {
    const title=document.getElementById(heading);
    if(!title)continue;
    const link=document.createElement('a');link.className='store-link';link.href='https://apps.apple.com/app/id'+id;link.target='_blank';link.rel='noopener noreferrer';link.setAttribute('aria-label',title.textContent+' on the iOS App Store (opens in a new tab)');link.innerHTML='iOS App Store<img src="assets/icons/external-link.svg" alt="">';title.after(link);
  }
  for (const game of games) {
    const target = document.querySelector('#' + game.id);
    if (!target) continue;
    let total = 0;
    const points = Object.entries(game.annual).map(([year, value]) => ({year, value: total += value})).filter(point => Number(point.year) >= 2022);
    const section = document.createElement('figure');
    section.className = 'growth';
    const caption = document.createElement('figcaption');
    caption.textContent = 'Total downloads';
    const chart = document.createElement('div');
    chart.className = 'growth-bars';
    for (const point of points) {
      const column = document.createElement('div');
      column.className = 'growth-column';
      column.style.setProperty('--height', (point.value / total * 100) + '%');
      const value = document.createElement('strong');
      value.textContent = format(point.value);
      const bar = document.createElement('span');
      bar.className = 'growth-bar';bar.setAttribute('aria-hidden', 'true');
      const year = document.createElement('span');
      year.textContent = point.year === '2026' ? 'Nov 2026' : point.year;
      column.append(value, bar, year);chart.append(column);
    }
    section.append(caption, chart);
    target.append(section);
  }
  document.querySelectorAll('video[controls]').forEach(video => video.addEventListener('play', () => {
    document.querySelectorAll('video').forEach(other => { if (other !== video) other.pause(); });
  }));
})();
