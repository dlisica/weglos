/* The two who ride for you, and everything the game says about them. All texts are drafts until an Austrian has read them.
   {N}: their name.
   The game takes the lines of a list in turn, so nothing repeats too soon. */
Weglos.RIDERS = {
  f: {
    name: 'Ferdl', trait: 'Fährt lieber. Hat immer eine Jause mit.', bag: 'Heute in seinem Rucksack',
    says: [ // one list for each ride, from a missed question to the Materialseilbahn
      ['{N} sagt, es kommt eh noch einer.', '{N} hat es auch nicht gewusst. Er steht dazu.'],
      ['{N} fragt, wo da der Lift ist.', '{N} nennt das eine Anreise.', '{N} macht Pause. Zum dritten Mal.'],
      ['{N} hat sich hingesetzt. Man setzt sich da nicht hin.', '{N} hält den Bügel für eine Lehne.', '{N} ist oben nicht ausgestiegen. Zwei Kinder haben geholfen.'],
      ['{N} hat ein Sitzkissen mit. Eines.', '{N} sitzt. Mehr hat er nie gewollt.', '{N} grüßt jeden, der unten geht.'],
      ['{N} packt die Leberkässemmel aus. Die ganze Gondel weiß es.', '{N} sucht die Sitzheizung. Er sucht noch.', '{N} redet mit allen. Es ist sonst keiner drin.'],
      ['{N} passt auf das Bier auf. Zwei fehlen schon.', 'Personen verboten. {N} sagt, er ist Zubehör.', '{N} zählt die Kisten nach. Es werden jedes Mal weniger.'],
    ],
    skipped: ['{N} hat Zeit. Und eine Semmel.', '{N} findet Auslassen vernünftig.'],
    wrong: ['{N} hätte das auch gesagt.', '{N} hätte das gelten lassen.', '{N} nickt. Das hilft nicht.'],
    summit: ['{N} hat schon bestellt.', '{N} kennt da einen Wirt.', '{N} braucht jetzt eine Suppe.'],
    end: '{N} findet, das reicht für heute.', valleyEnd: '{N} findet es im Tal auch schön.', topEnd: '{N} sucht den Lift hinunter.', other: '{N} sitzt schon beim Wirt.',
  },
  g: {
    name: 'Gitti', trait: 'Geht lieber. Fährt trotzdem mit.', bag: 'Heute in ihrem Rucksack',
    says: [
      ['{N} sagt nichts. Das ist das Schlimme.', '{N} hat es gewusst. Sie sagt es dir später.'],
      ['{N} wollte eh gehen.', '{N} geht vor. Sie nennt es gemütlich.', '{N} sagt, der Weg ist eh kurz. Er ist nicht kurz.'],
      ['{N} teilt sich den Bügel nicht.', '{N} wäre zu Fuß gleich schnell. Sagt sie.', '{N} fährt mit. Begeistert ist sie nicht.'],
      ['{N} findet ihn zu langsam.', '{N} schaut auf die Leute unten. Ein bisserl neidig.', '{N} wippt mit den Ski. Schneller wird er davon nicht.'],
      ['{N} hat das Fenster aufgemacht. Im Jänner.', '{N} steht. Sitzen kann sie daheim.', '{N} zählt die Stützen. Laut.'],
      ['{N} ist als Knödel angemeldet.', 'Personen verboten. {N} hat das Schild gelesen.', '{N} hat das Seil kontrolliert. Es passt, sagt sie.'],
    ],
    skipped: ['{N} hat keine Zeit.', '{N} wäre zu Fuß schon weiter.'],
    wrong: ['{N} schaut dich über die Brille an.', '{N} hätte das nicht gesagt.', '{N} hat eine Augenbraue bewegt.'],
    summit: ['{N} sieht den nächsten.', '{N} will kein Foto. Weiter.', '{N} war da schon. Zweimal.'],
    end: '{N} wäre noch weitergegangen.', valleyEnd: '{N} kennt den Weg hinauf.', topEnd: '{N} fragt, was jetzt noch kommt.', other: '{N} war schon vor euch da.',
  },
};
/* What is in the rucksack today, from Sunday to Saturday. It follows the calendar, so nothing has to be saved */
Weglos.BAG = [['zeitung', 'Die Sonntagszeitung. Bezahlt, heißt es.'], ['thermos', 'Eine Thermoskanne. Tee ist da keiner drin.'], ['gurkerl', 'Ein Glas Gurkerl. Fürs Gleichgewicht.'], ['ersatz', 'Ein Ersatzschnauzer. Man weiß ja nie.'], ['semmel', 'Eine Leberkässemmel. Noch warm.'], ['bier', 'Ein Krügerl. Nichts verschüttet.'], ['krapfen', 'Drei Krapfen. Ein vierter war nie da.']];
/* Under the picture to share: one line for the best ride of the round */
Weglos.SHARED = ['Der Lift ist ohne uns gefahren.', 'Zu Fuß. Wir wollten das so.', 'Schlepplift. Wir teilen uns den Bügel nicht.', 'Sessellift. Kalter Hintern, guter Blick.', 'Gondel. Die Ski bleiben draußen.', 'Personen verboten. Gesehen hat uns keiner.'];
