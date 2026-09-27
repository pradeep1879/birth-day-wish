export type BirthdayMemory = { src: string; caption: string };

export const birthdayDemo = {
  recipientName: 'Ananya',
  senderName: 'Your Best Friend',
  age: 21,
  birthdayDate: 'September 27',
  message: `Happy Birthday to one of the most beautiful souls I know. You have a way of making ordinary moments feel special, and every memory with you is something I'll always treasure.

I hope this year brings you everything you've been wishing for — more laughter, more adventures, more beautiful memories and all the happiness you deserve.

Never forget how loved and special you are.

Happy Birthday, Ananya ❤️`,
  music: '/assets/audio/birthday.mp3',
  musicFallback: '/assets/audio/birthday-demo.wav',
  primaryPhoto: '/assets/photos/memory-1.jpg',
  memories: [
    { src: '/assets/photos/memory-1.jpg', caption: 'That smile ❤️' },
    { src: '/assets/photos/memory-2.jpg', caption: 'One of our favorite days' },
    { src: '/assets/photos/memory-3.jpg', caption: 'Always making memories' },
    { src: '/assets/photos/memory-4.jpg', caption: 'More adventures soon ✨' },
  ],
  cakeAsset: '/assets/illustrations/cake.svg',
  envelopeAsset: '/assets/illustrations/envelope.svg',
};

export type BirthdayDemo = typeof birthdayDemo;
