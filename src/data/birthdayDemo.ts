export type BirthdayMemory = { src: string; caption: string };

export const birthdayDemo = {
  recipientName: "Ishika",
  senderName: "Your Best Friend",
  age: 21,
  birthdayDate: "September 27",
  page6Message: "Every year, I always remember this day, and I still do. I had been waiting for this day.",
  message: `Happy Birthday to someone who has always been incredibly special to me. You have been a beautiful part of so many of my happiest moments, and somehow, even the simplest moments felt better whenever you were around. Every memory with you holds a special place in my heart, and I know I’ll always cherish them.

I want you to know that I have loved you, I still do, and a part of me always will. I have wished for your happiness more times than you’ll ever know. Whenever I prayed for something, I often found myself wishing that you would always be okay, happy, and surrounded by everything good you deserve.

No matter where life takes us, I’ll always genuinely wish the best for you. I hope this year brings you countless reasons to smile, beautiful memories, peaceful days, and everything your heart has ever wished for.

Happy Birthday, Ishika. ❤️

You’ll always be someone I’m grateful to have known and loved.`,
  music: "/assets/audio/AUDIO-2026-09-27-17-32-54.aac",
  musicFallback: "/assets/audio/AUDIO-2026-09-27-17-32-54.aac",
  primaryPhoto: "/assets/photos/memory-1.jpg",
  memories: [
    {
      src: "/assets/photos/memory-2.jpg",
      caption: "A memory worth keeping ❤️",
    },
    {
      src: "/assets/photos/memory-3.jpg",
      caption: "One of my favorite moments ✨",
    },
  ],
  cakeAsset: "/assets/illustrations/cake.svg",
  envelopeAsset: "/assets/illustrations/envelope.svg",
};

export type BirthdayDemo = typeof birthdayDemo;
