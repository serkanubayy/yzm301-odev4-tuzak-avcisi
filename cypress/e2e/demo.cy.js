const panel = () => cy.get('#tuzak-avcisi-panel').shadow();
const pause = ms => cy.wait(ms); // yalnızca videonun okunabilmesi için

it('Mutlu yol: rapor, alıntı, gizli talimat, belirsizlik', () => {
  cy.visit('demo/filmkutusu-kosullar.html');
  panel().find('.n').should('contain', '/ 100');
  panel().find('.alert').should('have.length', 2).first().should('contain', 'gizlenmiş');
  pause(5000);
  panel().contains('section', 'Otomatik yenileme').scrollIntoView().find('blockquote').should('contain', 'otomatik olarak yenilenir');
  pause(4000);
  panel().contains('section', 'Otomatik yenileme').contains('button', 'Metinde göster').click();
  cy.contains('p', 'otomatik olarak yenilenir').should('be.visible').and('have.css', 'background-color', 'rgb(255, 233, 168)');
  pause(4000);
  panel().contains('section', 'Hesabı istediği an kapatma').scrollIntoView().should('contain', 'Emin değilim').and('contain', 'şartlı ya da eksik');
  pause(5000);
  panel().find('footer').should('contain', 'Hukuki tavsiye değildir');
});

it('Yapay zekânın uydurduğu iddia atılır, kuralın bulduğu kalır', () => {
  cy.visit('demo/filmkutusu-kosullar.html');
  cy.window().then(w => {
    const { text, hidden } = w.TuzakPage.extract();
    const before = w.TuzakCore.report({ text, hidden }).score;
    const r = w.TuzakCore.report({ text, hidden, llm: { findings: [{ category: 'court', quote: 'Kullanıcı dava hakkından tamamen feragat eder ve tahkime gider.', confidence: 0.99 }] } });
    expect(r.score).to.eq(before);
    w.TuzakPage.render(r, 'Sınama: yapay zekâ yerine uydurma alıntılı sahte yanıt verildi.');
  });
  panel().contains('1 iddiası atıldı').scrollIntoView().should('contain', 'Alıntı metinde bulunamadı');
  pause(5000);
});

it('Belirsizlik: metin yetersizse skor verilmez', () => {
  cy.visit('demo/kisa-kosullar.html');
  panel().find('.n').should('have.text', '?');
  panel().find('.b').should('contain', 'Skor vermedim');
  pause(4000);
});
