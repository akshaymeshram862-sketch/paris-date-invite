/* ============ A Date in Paris — story lines ============ */
(function () {
  'use strict';

  window.PARIS_MOMENTS = [
    { id: 'cafe',     icon: '☕', name: 'Go to a café',       title: 'A café on the corner',    line: 'Two cups on a small round table. One little note waits under yours.' },
    { id: 'flowers',  icon: '💐', name: 'Buy flowers',        title: 'A bunch of flowers',      line: '“For the pretty traveller,” the florist says.' },
    { id: 'crepes',   icon: '🥞', name: 'Eat crêpes',         title: 'Crêpes, still warm',      line: 'Share one. You get the chocolate on your nose.' },
    { id: 'book',     icon: '📖', name: 'Find a book',        title: 'A little bookshop',       line: 'You pick one for me. I pick one for you. Read them in the same week.' },
    { id: 'painted',  icon: '🎨', name: 'Get painted',        title: 'A painter in Montmartre', line: 'He draws us both in two minutes. He gives us one eyebrow each.' },
    { id: 'booth',    icon: '🎞️', name: 'Take booth photos',  title: 'The photo booth',         line: 'Four frames. One serious, three silly. We keep the strip forever.' },
    { id: 'carousel', icon: '🎠', name: 'Ride the carousel',  title: 'The carousel',            line: 'Pick a horse. Hold my hand when it starts.' },
    { id: 'boat',     icon: '🚤', name: 'Take a boat ride',   title: 'A slow boat on the Seine', line: 'Under the bridges. The city glows on both sides.' },
    { id: 'lock',     icon: '🔒', name: 'Lock a love lock',   title: 'A lock on the bridge',    line: 'Both our names. One click. The river keeps it safe.' },
    { id: 'dance',    icon: '💃', name: 'Dance by the river', title: 'Dance by the river',      line: 'No music. Only the water and your hand in mine.' },
    { id: 'stars',    icon: '✨', name: 'Watch the stars',    title: 'The stars over Paris',    line: '“Look up.” I find you a constellation and name it after you.' }
  ];

  const STEP_TALK = {
    cafe: { them: ['Is this seat taken?', 'I read your note under my cup.'], you: ['{to}, I still owe you that coffee.', 'Two cups. One note. Read it.'] },
    flowers: { them: ['Are those for me?', 'They smell like Paris.'], you: ['For the prettiest traveller.', 'Hold them. Hold my hand too.'] },
    crepes: { them: ['You have chocolate on your nose.', 'Share it with me?'], you: ['Careful, they are hot.', 'One bite for you, one for me.'] },
    book: { them: ['Pick one for me?', 'Read it with me this week.'], you: ['I pick this one for you.', 'We read them in the same week.'] },
    painted: { them: ['He gave us one eyebrow each!', 'Sit still. Smile.'], you: ['Best two minutes of my night.', 'We look good in paint.'] },
    booth: { them: ['One serious. Three silly!', 'Again! This one is my favourite.'], you: ['Say cheese, {to}.', 'One more. For the fridge.'] },
    carousel: { them: ['Hold my hand when it starts!', 'I pick the white horse.'], you: ['I have your hand. Always.', 'Pick a horse. I am right next to you.'] },
    boat: { them: ['The city is glowing.', 'Slow down, boat.'], you: ['Look at the tower, {to}.', 'Stay close. It is cold on the water.'] },
    lock: { them: ['Our names on one lock.', 'One click and it is forever.'], you: ['Tap the lock, {to}.', 'The river keeps it safe.'] },
    dance: { them: ['No music. Only the river.', 'Dance with me, {from}.'], you: ['Your hand in mine. That is enough.', 'One step left, one step right.'] },
    stars: { them: ['Look up!', 'Name one after me.'], you: ['That one is you, {to}.', 'I name the bright one after you.'] }
  };

  window.PARIS_LINES = {
    fillLine: function (s, g) {
      g = g || { to: 'you', from: 'me', city: 'your city' };
      return String(s).replace(/\{to\}/g, g.to).replace(/\{from\}/g, g.from).replace(/\{city\}/g, g.city);
    },

    linesFor: function (key, g) {
      g = g || { to: 'you', from: 'me', city: 'your city', question: 'Will you go out with me?' };
      if (key === 'invite') return {
        them: ['Is this really for me?', 'I got your invitation, {from}.', 'Paris? Tonight?'],
        you: ['{to}, will you come to Paris with me?', 'I saved you the window seat.', 'Say yes. The tower is already lit.']
      };
      if (key === 'ticket') return {
        them: ['{city} to Paris. I can’t believe it.', 'I have my ticket. Let’s go.'],
        you: ['Gate is open, {to}. Stay close to me.', 'One night in Paris. Just us two.']
      };
      if (key === 'finale') return {
        them: ['Look how the tower glows.', 'I had the best night, {from}.'],
        you: [g.question, 'The tower is listening, {to}.']
      };
      if (key === 'finaleYes') return {
        them: ['Yes! A thousand times yes!', 'Paris, for real. One day.'],
        you: ['You just made me the happiest.', 'Paris, for real. One day.']
      };
      return STEP_TALK[key] || {
        them: ['What a night in Paris.', 'Stay close to me, {from}.'],
        you: ['Come on, {to}. Next stop.', 'Stay with me. The night is young.']
      };
    },

    replyTo: function (text, g) {
      const t = String(text).toLowerCase();
      if (/\b(yes|yeah|yep|oui|sure|of course)\b/.test(t)) return 'Yes! I was hoping you would say that.';
      if (/\b(love|adore)\b/.test(t)) return 'I love you too, ' + g.to + '. More than Paris.';
      if (/\bmiss\b/.test(t)) return 'I miss you too. Come here.';
      if (/\b(hi|hello|hey|salut|bonjour)\b/.test(t)) return 'Hi, ' + g.to + '! I am so happy you are here.';
      if (/\b(coffee|cafe|café)\b/.test(t)) return 'Next coffee is on me. You still owe me one.';
      if (/\b(paris|tower|eiffel)\b/.test(t)) return 'Paris with you. One day, for real.';
      if (/\b(no|not yet)\b/.test(t)) return 'Take your time. I will wait right here.';
      if (/\?\s*$/.test(t)) return 'Hmm… hold my hand and find out.';
      const arr = ['I am listening. Tell me more.', 'That made me smile, ' + g.to + '.', 'Come closer. I want to hear it.', 'You have my whole attention.'];
      return arr[text.length % arr.length];
    }
  };
})();
