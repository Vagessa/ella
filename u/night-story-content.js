window.NIGHT_STORY={
  "title": "One More Message",
  "subtitle": "A late-night Vanessa problem, in several possible directions.",
  "start": "start",
  "art": {
    "backgrounds": {
      "room": "time-art/vanessa-room-night.webp",
      "parking": "night-art/parking.svg",
      "phone-post": "night-art/twitter-phone.webp?v=ef39bdfd25",
      "defeat": "night-art/defeat.svg",
      "quest-creation": "night-art/quest-creation.png",
      "quest-forest": "night-art/quest-forest.png?v=0b90140a4a",
      "quest-bridge": "night-art/quest-bridge.png",
      "quest-tower": "night-art/quest-tower.png",
      "quest-market": "night-art/quest-market.png?v=795e2ef7c4",
      "quest-camp": "night-art/quest-camp.png?v=3e69c44f5e",
      "quest-stairs": "night-art/quest-stairs.png",
      "quest-rooftops": "night-art/quest-rooftops.png",
      "quest-path": "night-art/quest-path.png?v=01f81fc410",
      "quest-battle": "night-art/quest-battle.png",
      "quest-market-entrance": "night-art/quest-market-entrance.png?v=2e2ff99dcc",
      "quest-lantern-stall": "night-art/quest-lantern-stall.png?v=b61178c24b",
      "quest-tower-empty": "night-art/quest-tower-empty.png",
      "quest-path-empty": "night-art/quest-path-empty.png?v=38c77d5cb8"
    },
    "portraits": {
      "vanessa": "night-art/vanessa-neutral.png?v=c18946563e",
      "ella": "",
      "quest-ella": "night-art/ella-witch.webp?v=f7e8374190"
    },
    "expressions": {
      "neutral": "night-art/vanessa-neutral.png?v=c18946563e",
      "scheming": "night-art/vanessa-scheming.webp?v=02999e881a",
      "defensive": "night-art/vanessa-defensive.png?v=261dc7cb29",
      "embarrassed": "night-art/vanessa-embarrassed.png?v=b5ad0f0816",
      "smug": "night-art/vanessa-smug.png?v=7b473b7259",
      "tired": "night-art/vanessa-tired.png?v=cdbb864ec7",
      "soft": "night-art/vanessa-soft.png?v=fda8425d12",
      "alarmed": "night-art/vanessa-alarmed.png?v=b4e2676401"
    },
    "classPortraits": {
      "witch": "night-art/ella-witch.webp?v=f7e8374190",
      "knight": "night-art/ella-knight.webp?v=aa5b9c956f",
      "bard": "night-art/ella-bard.webp?v=c82f9dd24f",
      "assassin": "night-art/ella-assassin.webp?v=78232107a5"
    },
    "vanessaCape": "night-art/vanessa-cape.png?v=b3aad53d8c",
    "itemIcons": {
      "gloss": "night-art/item-gloss.png?v=abbc6fa2b0",
      "credit": "night-art/item-credit.png?v=392dccede9",
      "snack": "night-art/item-snack.png?v=b24063903d",
      "camera": "night-art/item-camera.png?v=5549e41e03",
      "star": "night-art/item-star.png?v=48b22da1f0",
      "bell": "night-art/item-bell.png?v=7fb275ef75",
      "ribbon": "night-art/item-ribbon.png?v=167266c5be",
      "guild": "night-art/item-guild.png?v=3006c2b8b3",
      "healing-potion": "night-art/item-healing-potion.png?v=f66040d342",
      "focus-potion": "night-art/item-focus-potion.png",
      "shield-potion": "night-art/item-shield-potion.png?v=f61d9d4cc4"
    },
    "evilVanessa": "night-art/evil-vanessa.webp?v=08e96371aa",
    "evilVanessaCasting": "night-art/evil-vanessa-casting.webp?v=ee84e872f7",
    "evilVanessaPiercing": "night-art/evil-vanessa-piercing.webp?v=af2e9eb6c3",
    "evilVanessaFalling": "night-art/evil-vanessa-falling.webp?v=0cfb30d021",
    "battleEffects": {
      "doomscroll": "night-art/fx-cursed-notification.png?v=fb23ae8cb9",
      "piercing": "night-art/fx-piercing-bolt.png?v=417e8e52f7",
      "mirror": "night-art/fx-mirror-shard.png?v=5a3b9e4e80",
      "lesbian": "night-art/fx-lesbian-beam.png?v=2fd4f3bbc5",
      "shield": "night-art/fx-guard-shield.png?v=53049d4f1d",
      "heal": "night-art/fx-healing-mote.png?v=f9ebb34ac1",
      "witch": "night-art/fx-witch-orb.png?v=73710f44d9",
      "bard": "night-art/fx-bard-note.png?v=c7edb436bb",
      "assassin": "night-art/fx-shadow-blade.png?v=89d51fe354"
    }
  },
  "nodes": {
    "start": {
      "time": "01:47",
      "scene": "room",
      "lines": [
        {
          "who": "Narrator",
          "say": "London. Vanessa should be asleep. She is not."
        },
        {
          "who": "Vanessa",
          "say": "ella",
          "expression": "neutral"
        },
        {
          "who": "Vanessa",
          "say": "do you have a moment? i need some help",
          "expression": "neutral"
        }
      ],
      "next": "menu",
      "expression": "scheming"
    },
    "menu": {
      "time": "01:49",
      "scene": "room",
      "lines": [
        {
          "who": "Ella",
          "say": "of course, what's on your mind?"
        },
        {
          "who": "Vanessa",
          "say": "i have some ideas brewing in my mind right now..."
        }
      ],
      "choices": [
        {
          "text": "Please tell me you’re not texting your ex.",
          "to": "ex"
        },
        {
          "text": "What are you planning to post?",
          "to": "twitter"
        },
        {
          "text": "Why is there a cat listing open?",
          "to": "cat"
        },
        {
          "text": "It's bedtime, go to sleep.",
          "to": "sleep"
        },
        {
          "text": "You’re not queueing League again.",
          "to": "league"
        },
        {
          "text": "Want to watch a movie instead?",
          "to": "movie-pick"
        }
      ],
      "expression": "scheming",
      "phone": "I'M FULL OF BAD DECISIONS."
    },
    "ex": {
      "time": "01:52",
      "scene": "room",
      "lines": [
        {
          "who": "Vanessa",
          "say": "i’m not TEXTING my ex"
        },
        {
          "who": "Vanessa",
          "say": "i’m looking at our old chats. that's different.",
          "expression": "embarrassed"
        },
        {
          "who": "Narrator",
          "say": "The keyboard is open beneath an unsent draft. She has not pressed Send."
        }
      ],
      "choices": [
        {
          "text": "Do you miss her, or are you bored?",
          "to": "ex-why"
        },
        {
          "text": "Tell me what you were going to say.",
          "to": "ex-draft"
        },
        {
          "text": "Remember what happened last time?",
          "to": "ex-reminder"
        }
      ],
      "expression": "defensive",
      "phone": "DRAFT: hey, are you awake?\n....."
    },
    "ex-draft": {
      "time": "01:58",
      "scene": "room",
      "expression": "embarrassed",
      "lines": [
        {
          "who": "Vanessa",
          "say": "okay queen, if you say so... it might be long."
        },
        {
          "who": "Narrator",
          "say": "Several questionable paragraphs to Ella later, the original draft is still unsent."
        }
      ],
      "phone": "MESSAGE TO ELLA: [wall of text]",
      "choices": [
        {
          "text": "I've read it. Now delete the draft to your ex.",
          "to": "ex-delete"
        },
        {
          "text": "Actually, that sounded really convincing lol. Send it.",
          "to": "ex-send"
        },
        {
          "text": "Read what you just sent me. Is it worth it?",
          "to": "ex-reread"
        }
      ]
    },
    "ex-delete": {
      "time": "02:06",
      "scene": "room",
      "lines": [
        {
          "who": "Vanessa",
          "say": "deleted it",
          "expression": "neutral"
        },
        {
          "who": "Vanessa",
          "say": "are you proud?"
        }
      ],
      "expression": "smug",
      "choices": [
        {
          "text": "Now you will have no awkward conversation tomorrow!",
          "to": "ex-delete-after-reply"
        },
        {
          "text": "I’m proud.",
          "to": "ex-delete-other-reply"
        }
      ]
    },
    "ex-send": {
      "time": "02:11",
      "scene": "room",
      "lines": [
        {
          "who": "Narrator",
          "say": "Vanessa sends the message."
        },
        {
          "who": "Narrator",
          "say": "She immediately regrets it and stares at the chat.",
          "expression": "embarrassed"
        },
        {
          "who": "Vanessa",
          "say": "she’s typing omg",
          "expression": "alarmed"
        },
        {
          "who": "Narrator",
          "say": "She is not typing. That was her imagination."
        }
      ],
      "ending": {
        "id": "read",
        "tag": "THE EX ROUTE",
        "title": "A Very Long Three Dots",
        "text": "No reply ever arrives. Refreshing the chat 50 times did not help.\n\nVanessa sends Ella a screenshot and the words “oops lol”. ",
        "hint": "Some drafts are better left unsent. This one takes the other approach."
      },
      "expression": "alarmed"
    },
    "twitter": {
      "time": "02:03",
      "scene": "room",
      "expression": "scheming",
      "lines": [
        {
          "who": "Vanessa",
          "say": "what if i post my ass on twitter"
        },
        {
          "who": "Vanessa",
          "say": "i need some randoms attention. sounds like a good idea to me?!"
        }
      ],
      "phone": "PHOTO ATTACHED\nCAPTION: who wanna eat it?",
      "choices": [
        {
          "text": "Let me see the caption first.",
          "to": "twitter-caption"
        },
        {
          "text": "Save it. Reconsider in the morning.",
          "to": "twitter-draft"
        },
        {
          "text": "Bitch, give me the phone.",
          "to": "twitter-phone"
        }
      ]
    },
    "twitter-draft": {
      "time": "02:09",
      "scene": "room",
      "lines": [
        {
          "who": "Narrator",
          "say": "The photo is saved privately. The timeline receives no Vanessa ass today."
        },
        {
          "who": "Vanessa",
          "say": "fine. twitter will have to miss out... tonight."
        }
      ],
      "expression": "smug",
      "choices": [
        {
          "text": "A tragic night for the public fr.",
          "to": "twitter-draft-after-reply"
        },
        {
          "text": "Do you feel better now that posting is off the table?",
          "to": "twitter-draft-other-reply"
        }
      ]
    },
    "twitter-post": {
      "time": "02:13",
      "scene": "room",
      "lines": [
        {
          "who": "Narrator",
          "say": "Vanessa presses Post.",
          "scene": "phone-post",
          "showPortrait": false
        },
        {
          "who": "Vanessa",
          "say": "okay i’ve muted it already, i got scared."
        }
      ],
      "expression": "embarrassed",
      "choices": [
        {
          "text": "You literally only just posted it??",
          "to": "twitter-panic"
        },
        {
          "text": "Put the phone down now.",
          "to": "twitter-face-down"
        }
      ]
    },
    "cat": {
      "time": "02:18",
      "scene": "room",
      "lines": [
        {
          "who": "Vanessa",
          "say": "there’s a man selling a cat",
          "expression": "neutral"
        },
        {
          "who": "Vanessa",
          "say": "he wants to meet in a parking lot very late",
          "expression": "alarmed"
        }
      ],
      "expression": "scheming",
      "phone": "CAT FOR SALE\nLOCATION: a parking lot\nDETAILS: very few...",
      "choices": [
        {
          "text": "At this hour? Send me the listing before you go anywhere.",
          "to": "cat-after-reply"
        },
        {
          "text": "Is he even a real cat seller? What do you know about him?",
          "to": "cat-other-reply"
        }
      ]
    },
    "cat-check": {
      "time": "02:24",
      "scene": "room",
      "expression": "defensive",
      "lines": [
        {
          "who": "Narrator",
          "say": "The listing contains one blurry photograph, no useful details..."
        },
        {
          "who": "Vanessa",
          "say": "but it's a Maine Coon!!"
        }
      ],
      "choices": [
        {
          "text": "Show me the actual photo.",
          "to": "cat-photo"
        },
        {
          "text": "What has the seller said?",
          "to": "cat-seller"
        },
        {
          "text": "Where exactly does he want to meet?",
          "to": "cat-location"
        }
      ]
    },
    "cat-home": {
      "time": "02:29",
      "scene": "room",
      "lines": [
        {
          "who": "Vanessa",
          "say": "okay. i’m staying home. no parking lot cat tonight"
        },
        {
          "who": "Narrator",
          "say": "The coat stays on the chair. Vanessa closes the seller’s messages."
        },
        {
          "who": "Vanessa",
          "say": "staying here was clearly the better decision. thank you girl"
        }
      ],
      "ending": {
        "id": "cat-safe",
        "tag": "THE CAT ROUTE",
        "title": "No Cat Is Worth This",
        "text": "Vanessa stayed home. The coat stayed on the chair. The suspicious parking lot and man remained someone else’s problem.\n\nElla successfully talked Vanessa out of a terrible cat-buying expedition.",
        "hint": "A suspicious seller does not need a customer. Sometimes staying home is the whole victory."
      },
      "expression": "soft"
    },
    "cat-go": {
      "time": "02:37",
      "scene": "parking",
      "lines": [
        {
          "who": "Narrator",
          "say": "Most of the parking-lot lights are out. Vanessa stops beneath the one nearest the gate."
        },
        {
          "who": "Vanessa",
          "say": "im here. theres no car"
        },
        {
          "who": "Vanessa",
          "say": "i can't hear a cat either"
        }
      ],
      "next": "cat-wait",
      "expression": "alarmed",
      "phone": "BATTERY: 2%"
    },
    "cat-over": {
      "time": "02:41",
      "scene": "blackout",
      "lines": [
        {
          "who": "Narrator",
          "say": "The screen goes dark."
        },
        {
          "who": "Narrator",
          "say": "No reply arrives."
        }
      ],
      "ending": {
        "id": "cat-death",
        "tag": "SHE DIED",
        "title": "Curiosity Killed Vanessa",
        "text": "Vanessa went to the sketchy parking lot. She died...\n\nThe cat never appears.",
        "hint": "Ignore the red flags and follow the parking-lot plan all the way through."
      },
      "expression": "alarmed"
    },
    "sleep": {
      "time": "03:12",
      "scene": "room",
      "expression": "defensive",
      "lines": [
        {
          "who": "Vanessa",
          "say": "i was literally about to"
        },
        {
          "who": "Narrator",
          "say": "The PC is on. The phone is in her hand. The bed has not been prepared."
        }
      ],
      "choices": [
        {
          "text": "Turn the PC off. Phone away. ",
          "to": "sleep-soft"
        },
        {
          "text": "One last message is allowed, but only once you’re in bed.",
          "to": "sleep-from-bed"
        },
        {
          "text": "Get water, brush your teeth, then bed. In that order.",
          "to": "sleep-ready"
        }
      ]
    },
    "sleep-soft": {
      "time": "03:33",
      "scene": "room",
      "expression": "soft",
      "lines": [
        {
          "who": "Vanessa",
          "say": "okay. shutting it down now"
        },
        {
          "who": "Narrator",
          "say": "The PC switches off. "
        }
      ],
      "choices": [
        {
          "text": "Goodnight!",
          "to": "sleep-kind"
        },
        {
          "text": "If you send one TikTok after this, i swear..",
          "to": "sleep-threat"
        },
        {
          "text": "A round of applause!!",
          "to": "sleep-tease"
        }
      ]
    },
    "sleep-bargain": {
      "time": "03:26",
      "scene": "room",
      "lines": [
        {
          "who": "Narrator",
          "say": "Vanessa spends the next five minutes asking for “just one more minute” instead of turning off the PC."
        },
        {
          "who": "Vanessa",
          "say": "okay i realize i could’ve been in bed by now"
        }
      ],
      "expression": "smug",
      "choices": [
        {
          "text": "GO TO SLEEP BITCH",
          "to": "sleep-bargain-after-reply"
        },
        {
          "text": "All that negotiating and the PC is still on.",
          "to": "sleep-bargain-other-reply"
        }
      ]
    },
    "league": {
      "time": "03:32",
      "scene": "room",
      "expression": "scheming",
      "lines": [
        {
          "who": "Vanessa",
          "say": "one last league game"
        },
        {
          "who": "Vanessa",
          "say": "i can’t end on another loss. the next one could finally be a win ella!!"
        }
      ],
      "phone": "QUEUE AGAIN?\nthis time will be different",
      "choices": [
        {
          "text": "Close the client....",
          "to": "league-close"
        },
        {
          "text": "Okay sure, I believe in you!!",
          "to": "league-queue"
        },
        {
          "text": "What if we talked instead?",
          "to": "league-talk"
        }
      ]
    },
    "league-queue": {
      "time": "04:51",
      "scene": "room",
      "lines": [
        {
          "who": "Narrator",
          "say": "It was not a win.",
          "scene": "defeat",
          "showPortrait": false,
          "caption": "One last game. An extremely familiar result."
        },
        {
          "who": "Vanessa",
          "say": "i can’t end on that wtf"
        }
      ],
      "expression": "alarmed",
      "choices": [
        {
          "text": "The loss was your teammate’s fault, right?",
          "to": "league-blame"
        },
        {
          "text": "You should stop now...",
          "to": "league-after-loss"
        }
      ]
    },
    "league-close": {
      "time": "03:38",
      "scene": "room",
      "expression": "defensive",
      "lines": [
        {
          "who": "Narrator",
          "say": "The client closes."
        },
        {
          "who": "Vanessa",
          "say": "i feel like i’ve fully healed mentally and become a better person :O"
        },
        {
          "who": "Narrator",
          "say": "A moment later, the League client reappears. Vanessa has opened it again."
        }
      ],
      "choices": [
        {
          "text": "Show me your screen.",
          "to": "league-show-screen"
        },
        {
          "text": "You’re suspiciously quiet.",
          "to": "league-quiet"
        },
        {
          "text": "I’m trusting you.",
          "to": "league-trust"
        }
      ]
    },
    "league-talk": {
      "time": "03:44",
      "scene": "room",
      "lines": [
        {
          "who": "Narrator",
          "say": "Vanessa moves the cursor away from the queue button and waits for Ella’s next message."
        }
      ],
      "expression": "soft",
      "choices": [
        {
          "text": "Do you actually want another match, or are you addicted?",
          "to": "league-talk-honest"
        },
        {
          "text": "Tell me some gossip.",
          "to": "league-talk-other-reply"
        }
      ]
    },
    "ex-why": {
      "time": "01:54",
      "scene": "room",
      "expression": "embarrassed",
      "lines": [
        {
          "who": "Vanessa",
          "say": "both"
        },
        {
          "who": "Vanessa",
          "say": "i miss her, and i need to be touched!! i might also be bored"
        }
      ],
      "choices": [
        {
          "text": "Missing the good parts is not worth reopening old wounds.",
          "to": "ex-reassure"
        },
        {
          "text": "So you’re bored with a keyboard... oh shittings",
          "to": "ex-tease"
        },
        {
          "text": "Then send the message to me as a distraction, better than unsent!?",
          "to": "ex-draft"
        }
      ]
    },
    "ex-reassure": {
      "time": "01:56",
      "scene": "room",
      "expression": "soft",
      "lines": [
        {
          "who": "Vanessa",
          "say": "okay yes, you're right."
        },
        {
          "who": "Vanessa",
          "say": "what do i do with all this typing energy then??"
        }
      ],
      "choices": [
        {
          "text": "Put it in this chat. I can read it.",
          "to": "ex-draft"
        },
        {
          "text": "Delete the draft before we give that energy somewhere else to go.",
          "to": "ex-delete"
        }
      ]
    },
    "ex-tease": {
      "time": "01:56",
      "scene": "room",
      "expression": "smug",
      "lines": [
        {
          "who": "Vanessa",
          "say": "oop, you got me there"
        },
        {
          "who": "Vanessa",
          "say": "accurate. but still"
        }
      ],
      "choices": [
        {
          "text": "Send me the wall of text instead.",
          "to": "ex-draft"
        },
        {
          "text": "You should close her dms now.",
          "to": "ex-delete"
        }
      ]
    },
    "ex-reminder": {
      "time": "01:55",
      "scene": "room",
      "expression": "defensive",
      "lines": [
        {
          "who": "Vanessa",
          "say": "i was hoping you would forget about that..."
        },
        {
          "who": "Vanessa",
          "say": "okay yes. i remember i looked like a jester",
          "expression": "embarrassed"
        }
      ],
      "choices": [
        {
          "text": "You can miss her and still leave her alone.",
          "to": "ex-reassure"
        },
        {
          "text": "Tell me what you want to send before you do anything.",
          "to": "ex-draft"
        }
      ]
    },
    "ex-reread": {
      "time": "02:02",
      "scene": "room",
      "expression": "tired",
      "lines": [
        {
          "who": "Vanessa",
          "say": "seeing it all written down is humbling, i'm such a chud"
        },
        {
          "who": "Vanessa",
          "say": "i don’t actually want to have this conversation with her tonight you're right"
        }
      ],
      "choices": [
        {
          "text": "Delete the draft. You’ve already said it somewhere safe.",
          "to": "ex-delete"
        },
        {
          "text": "Leave it unsent and close the chat. You can decide tomorrow.",
          "to": "ex-close-draft"
        }
      ]
    },
    "twitter-caption": {
      "time": "02:05",
      "scene": "room",
      "expression": "scheming",
      "lines": [
        {
          "who": "Vanessa",
          "say": "no problem, already prepared a caption anyway"
        },
        {
          "who": "Vanessa",
          "say": "what do you think?"
        }
      ],
      "phone": "PHOTO ATTACHED\nCAPTION: who wanna eat it?",
      "choices": [
        {
          "text": "Hmm not bad, post it.",
          "to": "twitter-post"
        },
        {
          "text": "The caption is good. Keep it in drafts anyway.",
          "to": "twitter-draft"
        },
        {
          "text": "What about “how many spanks?” instead?",
          "to": "twitter-worse-caption"
        }
      ]
    },
    "twitter-worse-caption": {
      "time": "02:07",
      "scene": "room",
      "expression": "smug",
      "lines": [
        {
          "who": "Vanessa",
          "say": "that's even worse than mine, let's do it :evil:"
        },
        {
          "who": "Vanessa",
          "say": "but wait, are you saying I should post it or no?!"
        }
      ],
      "phone": "PHOTO ATTACHED\nCAPTION: how many spanks?",
      "choices": [
        {
          "text": "Post it. I want to see how fast you panic.",
          "to": "twitter-post"
        },
        {
          "text": "Don't. For your eyes only please.",
          "to": "twitter-draft"
        }
      ]
    },
    "twitter-panic": {
      "time": "02:14",
      "scene": "room",
      "expression": "embarrassed",
      "lines": [
        {
          "who": "Vanessa",
          "say": "yes, but twitter is a scary place ella..."
        },
        {
          "who": "Narrator",
          "say": "She checks the phone again before finishing the sentence."
        }
      ],
      "choices": [
        {
          "text": "Delete it if you don’t want it up anymore?",
          "to": "twitter-delete-fast"
        },
        {
          "text": "Check the notifications.",
          "to": "twitter-notifications"
        },
        {
          "text": "Leave it alone. Don't refresh all night please.",
          "to": "twitter-face-down"
        }
      ]
    },
    "twitter-notifications": {
      "time": "02:15",
      "scene": "room",
      "expression": "alarmed",
      "lines": [
        {
          "who": "Narrator",
          "say": "A few notifications. None of them from beautiful lesbians!??? wtf"
        },
        {
          "who": "Vanessa",
          "say": "okay i have received my attention. why is it all men?! this was not the target audience I POST ASS FOR WOMEN ONLY!!!"
        }
      ],
      "choices": [
        {
          "text": "That’s enough. Put the phone down.",
          "to": "twitter-face-down"
        },
        {
          "text": "Delete it. Kill those men!!",
          "to": "twitter-delete-fast"
        }
      ]
    },
    "twitter-delete-fast": {
      "time": "02:16",
      "scene": "room",
      "expression": "embarrassed",
      "lines": [
        {
          "who": "Narrator",
          "say": "The post disappears only 3 minutes after going up."
        },
        {
          "who": "Vanessa",
          "say": "why would a man be there!? :("
        }
      ],
      "ending": {
        "id": "deleted-43",
        "title": "Deleted After 3 Minutes",
        "tag": "THE TWITTER ROUTE",
        "text": "The caption had a longer development period than the post had a lifespan.\n\nVanessa would like everyone to respect her brief artistic nudity era, and kill all men.",
        "hint": "Posting is reversible. See how Vanessa feels once the attention arrives."
      }
    },
    "twitter-face-down": {
      "time": "02:18",
      "scene": "room",
      "expression": "smug",
      "lines": [
        {
          "who": "Narrator",
          "say": "Vanessa puts the phone face down."
        },
        {
          "who": "Vanessa",
          "say": "if you see me check it again, just ignore me."
        }
      ],
      "ending": {
        "id": "timeline",
        "tag": "THE TWITTER ROUTE",
        "title": "The Post Survives",
        "text": "The timeline has been fed. Vanessa puts the phone face down, then picks it up for one last look.\n\nThe post stays up. Her claim that she is being relaxed about it is less convincing.",
        "hint": "Let the post survive the panic. The notifications can wait."
      }
    },
    "cat-photo": {
      "time": "02:25",
      "scene": "room",
      "expression": "scheming",
      "lines": [
        {
          "who": "Narrator",
          "say": "The photograph is blurry enough to be a cat, a cushion, or literally anything."
        },
        {
          "who": "Vanessa",
          "say": "looks like a cat without my glasses, right?!"
        }
      ],
      "phone": "ONE BLURRY PHOTO\nMAYBE A CAT",
      "choices": [
        {
          "text": "Ask for a video. I’m invested.",
          "to": "cat-video"
        },
        {
          "text": "You are not leaving the house to get murdered.",
          "to": "cat-home"
        },
        {
          "text": "True, it could still be a cat. Go anyway.",
          "to": "cat-go"
        }
      ]
    },
    "cat-seller": {
      "time": "02:25",
      "scene": "room",
      "expression": "alarmed",
      "lines": [
        {
          "who": "Vanessa",
          "say": "he said “cash only”. then “come alone”. then sent a thumbs up"
        },
        {
          "who": "Narrator",
          "say": "The thumbs up is doing a lot of work."
        }
      ],
      "choices": [
        {
          "text": "That is enough of that listing. Close it please.",
          "to": "cat-home"
        },
        {
          "text": "Ask for a video of this \"cat\".",
          "to": "cat-video"
        },
        {
          "text": "The thumbs up seems trustworthy. Get your coat.",
          "to": "cat-go"
        }
      ]
    },
    "cat-location": {
      "time": "02:25",
      "scene": "room",
      "expression": "embarrassed",
      "lines": [
        {
          "who": "Vanessa",
          "say": "the listing says “you’ll see me”. no other details.",
          "expression": "alarmed"
        },
        {
          "who": "Vanessa",
          "say": "i see why you’re making that face"
        }
      ],
      "choices": [
        {
          "text": "We are ending this right here, stop.",
          "to": "cat-home"
        },
        {
          "text": "Ask for a video before anything else happens.",
          "to": "cat-video"
        },
        {
          "text": "We’re committed now. Go.",
          "to": "cat-go"
        }
      ]
    },
    "cat-video": {
      "time": "02:27",
      "scene": "room",
      "expression": "alarmed",
      "lines": [
        {
          "who": "Narrator",
          "say": "A video arrives. It contains whiskers. It contains ears."
        },
        {
          "who": "Narrator",
          "say": "It also contains a grown man saying “meow” through a cat filter."
        },
        {
          "who": "Vanessa",
          "say": "what the fuck? i don’t think that’s a maine coon"
        }
      ],
      "choices": [
        {
          "text": "Close the listing. I’m never letting you forget this.",
          "to": "cat-filter-ending"
        },
        {
          "text": "Please send me that video before you block him.",
          "to": "cat-filter-save"
        }
      ]
    },
    "cat-filter-ending": {
      "time": "02:28",
      "scene": "room",
      "expression": "embarrassed",
      "lines": [
        {
          "who": "Vanessa",
          "say": "i got cat fished literally"
        }
      ],
      "ending": {
        "id": "cat-filter",
        "title": "Not That Kind of Catfish",
        "tag": "THE CAT ROUTE",
        "text": "No cat changed hands. Nobody went to the parking lot.",
        "hint": "Before meeting any alleged cat, ask for moving evidence. Keep investigating."
      }
    },
    "cat-filter-save": {
      "time": "02:28",
      "scene": "room",
      "expression": "defensive",
      "lines": [
        {
          "who": "Narrator",
          "say": "Vanessa sends the video to Ella, then blocks the seller before he can offer another meow."
        },
        {
          "who": "Vanessa",
          "say": "please make this a sticker"
        }
      ],
      "next": "cat-filter-ending"
    },
    "league-show-screen": {
      "time": "03:40",
      "scene": "room",
      "expression": "embarrassed",
      "lines": [
        {
          "who": "Narrator",
          "say": "The cursor is hovering over the queue button."
        },
        {
          "who": "Vanessa",
          "say": "that’s just where my mouse idles. a coincidence lol"
        }
      ],
      "choices": [
        {
          "text": "Close it properly. I can see it.",
          "to": "league-resign-ending"
        },
        {
          "text": "Queue then, one more loss.",
          "to": "league-queue"
        }
      ]
    },
    "league-quiet": {
      "time": "03:40",
      "scene": "room",
      "expression": "scheming",
      "lines": [
        {
          "who": "Vanessa",
          "say": "i was waiting for an update",
          "expression": "neutral"
        },
        {
          "who": "Narrator",
          "say": "There is no update."
        },
        {
          "who": "Vanessa",
          "say": "a telepathic update maybe or something",
          "expression": "embarrassed"
        }
      ],
      "choices": [
        {
          "text": "Close the client.",
          "to": "league-resign-ending"
        },
        {
          "text": "At least admit you want to queue.",
          "to": "league-confess"
        }
      ]
    },
    "league-trust": {
      "time": "03:40",
      "scene": "room",
      "expression": "soft",
      "lines": [
        {
          "who": "Vanessa",
          "say": "that is a lot of pressure to put on me right now!!",
          "expression": "embarrassed"
        },
        {
          "who": "Narrator",
          "say": "For a moment, the queue button is left alone."
        }
      ],
      "choices": [
        {
          "text": "You can do it. I believe in you!!",
          "to": "league-resign-ending"
        },
        {
          "text": "Okay, tell me honestly. Are you queueing?",
          "to": "league-confess"
        }
      ]
    },
    "league-confess": {
      "time": "03:42",
      "scene": "room",
      "expression": "smug",
      "lines": [
        {
          "who": "Vanessa",
          "say": "yes. in my mind i have already won the next one"
        }
      ],
      "choices": [
        {
          "text": "Let the imaginary win be enough. Close the client.",
          "to": "league-resign-ending"
        },
        {
          "text": "Then go get your imaginary win...",
          "to": "league-queue"
        }
      ]
    },
    "league-resign-ending": {
      "time": "03:44",
      "scene": "room",
      "expression": "tired",
      "lines": [
        {
          "who": "Narrator",
          "say": "The client closes. This time the monitor stays quiet."
        },
        {
          "who": "Vanessa",
          "say": "Congratulations!! to me."
        }
      ],
      "ending": {
        "id": "resigned",
        "tag": "THE LEAGUE ROUTE",
        "title": "Notice of Resignation",
        "text": "League is closed for the night. Phew.\n\nVanessa spends the next ten minutes explaining everything her team did wrong.",
        "hint": "Convince her to close League before another match begins."
      }
    },
    "league-blame": {
      "time": "04:52",
      "scene": "room",
      "expression": "defensive",
      "lines": [
        {
          "who": "Vanessa",
          "say": "finally someone understands that it’s not my fault"
        },
        {
          "who": "Narrator",
          "say": "A detailed explanation begins."
        }
      ],
      "choices": [
        {
          "text": "I’ve heard your case. Close the client now.",
          "to": "league-post-loss-close"
        },
        {
          "text": "This demands one more game!",
          "to": "league-queue-ending"
        }
      ]
    },
    "league-after-loss": {
      "time": "04:52",
      "scene": "room",
      "expression": "tired",
      "lines": [
        {
          "who": "Vanessa",
          "say": "i am trying to end on a win"
        },
        {
          "who": "Narrator",
          "say": "The queue button waits again."
        }
      ],
      "choices": [
        {
          "text": "End on having a nice sleep instead!",
          "to": "league-post-loss-close"
        },
        {
          "text": "Fine. Surely the next one...",
          "to": "league-queue-ending"
        }
      ]
    },
    "league-queue-ending": {
      "time": "04:54",
      "scene": "room",
      "expression": "alarmed",
      "lines": [
        {
          "who": "Narrator",
          "say": "Vanessa presses Find Match again before the last defeat has left the results screen."
        }
      ],
      "ending": {
        "id": "queue",
        "tag": "THE LEAGUE ROUTE",
        "title": "Surely the Next One",
        "text": "The last match was not, in fact, the last match. Vanessa instantly requeues.\n\nElla might be to blame here.",
        "hint": "A loss is apparently a reason to queue again. Encourage that logic."
      }
    },
    "league-post-loss-close": {
      "time": "04:54",
      "scene": "room",
      "expression": "tired",
      "lines": [
        {
          "who": "Narrator",
          "say": "Vanessa closes the client after the loss. It feels bad."
        },
        {
          "who": "Vanessa",
          "say": "i have survived but at what cost"
        }
      ],
      "ending": {
        "id": "unfinished-business",
        "title": "An Unfinished Losing Streak",
        "tag": "THE LEAGUE ROUTE",
        "text": "The final match was a loss. It was also the final match. FOR REAL",
        "hint": "One more match can still be the last one, even if she loses."
      }
    },
    "sleep-kind": {
      "time": "03:35",
      "scene": "room",
      "expression": "soft",
      "lines": [
        {
          "who": "Vanessa",
          "say": "goodnight queen. thank you for your kindness!!"
        }
      ],
      "next": "sleep-ping"
    },
    "sleep-threat": {
      "time": "03:35",
      "scene": "room",
      "expression": "embarrassed",
      "lines": [
        {
          "who": "Vanessa",
          "say": "my bad... i won't. or will i?!"
        }
      ],
      "next": "sleep-ping"
    },
    "sleep-tease": {
      "time": "03:35",
      "scene": "room",
      "expression": "smug",
      "lines": [
        {
          "who": "Vanessa",
          "say": "thank you!! why are we clapping"
        }
      ],
      "next": "sleep-ping"
    },
    "sleep-ping": {
      "time": "03:37",
      "scene": "room",
      "expression": "scheming",
      "lines": [
        {
          "who": "Narrator",
          "say": "The room goes quiet. Then one small notification lights the phone."
        },
        {
          "who": "Vanessa",
          "say": "wait one last thing"
        }
      ],
      "phone": "VANESSA IS TYPING…",
      "choices": [
        {
          "text": "What is it?",
          "to": "sleep-answer"
        },
        {
          "text": "Goodnight, Vanessa. Actually goodnight this time.",
          "to": "sleep-final-message"
        },
        {
          "text": "Don’t reply. The conversation is finished for tonight.",
          "to": "sleep-final-goodnight"
        }
      ]
    },
    "sleep-answer": {
      "time": "03:39",
      "scene": "room",
      "expression": "scheming",
      "lines": [
        {
          "who": "Vanessa",
          "say": "do you think i should join a lesbian tinder or something?",
          "expression": "neutral"
        },
        {
          "who": "Narrator",
          "say": "The question is not urgent at all."
        }
      ],
      "choices": [
        {
          "text": "We can investigate that tomorrow. Sleep.",
          "to": "sleep-final-goodnight"
        },
        {
          "text": "Probably not tbh.",
          "to": "sleep-one-more"
        }
      ]
    },
    "sleep-final-message": {
      "time": "03:39",
      "scene": "room",
      "expression": "tired",
      "lines": [
        {
          "who": "Vanessa",
          "say": "okay. good night for real now"
        }
      ],
      "next": "sleep-final-goodnight"
    },
    "sleep-final-goodnight": {
      "time": "03:42",
      "scene": "room",
      "expression": "tired",
      "lines": [
        {
          "who": "Narrator",
          "say": "The phone stays dark. The next message can wait until morning."
        }
      ],
      "ending": {
        "id": "goodnight",
        "tag": "THE SLEEP ROUTE",
        "title": "Goodnight, Finally",
        "text": "PC off. Phone face down. Head on the pillow. Eyes shut.\n\nThe chat has gone quiet.\n\nThis time, there really isn’t another message.",
        "hint": "Give her a proper goodnight, then resist extending the conversation."
      }
    },
    "sleep-one-more": {
      "time": "03:45",
      "scene": "room",
      "expression": "smug",
      "lines": [
        {
          "who": "Vanessa",
          "say": "Yes, I agree tbh. ty"
        },
        {
          "who": "Narrator",
          "say": "They have accidentally opened a conversation about her dating life."
        }
      ],
      "ending": {
        "id": "last-last-message",
        "title": "One Last Last Message",
        "tag": "THE SLEEP ROUTE",
        "text": "Vanessa did not fall asleep quite yet. The question of whether Vanessa can find love was too pressing.",
        "hint": "Take her unnecessary bedtime question seriously enough to keep talking."
      }
    },
    "ex-delete-after-reply": {
      "time": "02:06",
      "scene": "room",
      "lines": [
        {
          "who": "Vanessa",
          "say": "no message sent..."
        }
      ],
      "ending": {
        "id": "unsent",
        "tag": "THE EX ROUTE",
        "title": "Character Development",
        "text": "The message remained unsent. Vanessa survived a moment of weakness.\n",
        "hint": "Let her talk about the ex without letting the message reach the ex."
      },
      "expression": "smug"
    },
    "ex-delete-other-reply": {
      "time": "02:06",
      "scene": "room",
      "lines": [
        {
          "who": "Vanessa",
          "say": "THANK YOU 😽"
        }
      ],
      "expression": "smug",
      "next": "ex-delete-after-reply"
    },
    "twitter-draft-after-reply": {
      "time": "02:09",
      "scene": "room",
      "lines": [
        {
          "who": "Vanessa",
          "say": "saved for me. twitter can find something else to goon to"
        }
      ],
      "ending": {
        "id": "drafts",
        "tag": "THE TWITTER ROUTE",
        "title": "A National Loss",
        "text": "The photo stayed in the drafts. No notifications, no panic deleting, no explaining to anyone.\n\nA rare occasion when “sleep on it” has worked as advice wth!!",
        "hint": "Art can remain unpublished. Protect the timeline before the post goes up."
      },
      "expression": "smug"
    },
    "twitter-draft-other-reply": {
      "time": "02:09",
      "scene": "room",
      "lines": [
        {
          "who": "Vanessa",
          "say": "yes actually. now i can enjoy the photo without wondering who is looking at it"
        }
      ],
      "expression": "smug",
      "next": "twitter-draft-settled"
    },
    "cat-after-reply": {
      "time": "02:18",
      "scene": "room",
      "lines": [
        {
          "who": "Vanessa",
          "say": "he wants to meet tonight. here’s the listing. please look before you judge me"
        }
      ],
      "choices": [
        {
          "text": "Absolutely not. Let me look at this.",
          "to": "cat-check"
        },
        {
          "text": "I have Zoran. I can just send you pics of him!",
          "to": "cat-zoran-pics"
        },
        {
          "text": "Get your coat ho. Let’s see what happens.",
          "to": "cat-go"
        }
      ],
      "expression": "scheming",
      "phone": "CAT FOR SALE\nLOCATION: a parking lot\nDETAILS: very few..."
    },
    "cat-other-reply": {
      "time": "02:18",
      "scene": "room",
      "lines": [
        {
          "who": "Vanessa",
          "say": "one blurry photo and he says it is a maine coon. that is all i know about it unfortunately"
        }
      ],
      "expression": "scheming",
      "phone": "CAT FOR SALE\nLOCATION: a parking lot\nDETAILS: very few...",
      "next": "cat-after-reply"
    },
    "sleep-bargain-after-reply": {
      "time": "03:26",
      "scene": "room",
      "lines": [
        {
          "who": "Vanessa",
          "say": "okay okay. no more stalling. i’m going to bed"
        }
      ],
      "choices": [
        {
          "text": "No more messages. GO TO SLEEP!",
          "to": "sleep-soft"
        },
        {
          "text": "Fine. One last message, from bed. Then we are done.",
          "to": "sleep-from-bed"
        }
      ],
      "expression": "smug"
    },
    "sleep-bargain-other-reply": {
      "time": "03:26",
      "scene": "room",
      "lines": [
        {
          "who": "Vanessa",
          "say": "i thought i could negotiate an extension. shopping won't buy itself?!"
        }
      ],
      "expression": "smug",
      "next": "sleep-bargain-after-reply"
    },
    "league-talk-after-reply": {
      "time": "03:44",
      "scene": "room",
      "lines": [
        {
          "who": "Vanessa",
          "say": "this is a better use of the evening"
        },
        {
          "who": "Narrator",
          "say": "The queue timer never starts."
        },
        {
          "who": "Narrator",
          "say": "The conversation carries on well after the client has been forgotten."
        }
      ],
      "ending": {
        "id": "company",
        "tag": "THE QUIET ENDING",
        "title": "Still Here",
        "text": "The queue timer never started. Vanessa forgot to press Find Match, then stopped wanting to.",
        "hint": "League might be an excuse to have someone stay and talk."
      },
      "expression": "soft"
    },
    "league-talk-other-reply": {
      "time": "03:44",
      "scene": "room",
      "lines": [
        {
          "who": "Vanessa",
          "say": "okay. i have gossip."
        },
        {
          "who": "Narrator",
          "say": "Vanessa sends a screenshot unrelated to League and begins explaining."
        }
      ],
      "expression": "soft",
      "next": "league-talk-after-reply"
    },
    "twitter-phone": {
      "time": "02:05",
      "scene": "room",
      "expression": "defensive",
      "lines": [
        {
          "who": "Vanessa",
          "say": "alright fine. i'm putting it down. but the photo is good, right?"
        },
        {
          "who": "Narrator",
          "say": "Vanessa backs out of the post without sending it. The photo is still saved, and she waits for Ella’s verdict."
        }
      ],
      "choices": [
        {
          "text": "It is. Save it privately tho. Twitter can survive without it.",
          "to": "twitter-draft"
        },
        {
          "text": "Fine, it is good. If you really want to post, show me the caption first.",
          "to": "twitter-caption"
        }
      ]
    },
    "sleep-ready": {
      "time": "03:20",
      "scene": "room",
      "expression": "tired",
      "lines": [
        {
          "who": "Vanessa",
          "say": "why does going to bed have to be so annoying!!"
        },
        {
          "who": "Narrator",
          "say": "She returns with water and freshly brushed teeth. The PC is still on."
        }
      ],
      "choices": [
        {
          "text": "Last task: turn the PC off. ",
          "to": "sleep-soft"
        },
        {
          "text": "You’ve done the routine. Five minutes to stop procrastinating and go to sleep.",
          "to": "sleep-bargain"
        }
      ]
    },
    "sleep-from-bed": {
      "time": "03:30",
      "scene": "room",
      "expression": "soft",
      "lines": [
        {
          "who": "Narrator",
          "say": "Vanessa switches off the PC, gets ready for bed and climbs under the blanket. Only her phone is still glowing."
        },
        {
          "who": "Vanessa",
          "say": "okay. one message. hmmm"
        }
      ],
      "choices": [
        {
          "text": "Make it a goodnight. I will still be here tomorrow.",
          "to": "sleep-kind"
        },
        {
          "text": "All right. What’s your last thought?",
          "to": "sleep-answer"
        }
      ]
    },
    "cat-zoran-pics": {
      "time": "02:21",
      "scene": "room",
      "expression": "soft",
      "lines": [
        {
          "who": "Vanessa",
          "say": "okay yes. send him RIGHT NEOW. i can look at a cat without getting murdered for it!!"
        },
        {
          "who": "Narrator",
          "say": "Ella sends a photo of Zoran. Vanessa zooms in on his little face."
        },
        {
          "who": "Vanessa",
          "say": "look at him!! what a cutie :3"
        }
      ],
      "next": "cat-home"
    },
    "ex-close-draft": {
      "time": "03:20",
      "scene": "room",
      "expression": "soft",
      "lines": [
        {
          "who": "Narrator",
          "say": "Vanessa leaves the draft unsent and closes the chat without sending it."
        },
        {
          "who": "Vanessa",
          "say": "closed it. tomorrow me can read it and be grateful i didn’t press send"
        }
      ],
      "next": "ex-delete-after-reply"
    },
    "twitter-draft-settled": {
      "time": "03:16",
      "scene": "room",
      "expression": "soft",
      "lines": [
        {
          "who": "Narrator",
          "say": "The photo stays in Vanessa’s private folder. She closes twitter."
        }
      ],
      "next": "twitter-draft-after-reply"
    },
    "league-talk-honest": {
      "time": "03:48",
      "scene": "room",
      "expression": "soft",
      "lines": [
        {
          "who": "Vanessa",
          "say": "honestly? maybe. queuing again was a terrible way of dealing with that"
        },
        {
          "who": "Vanessa",
          "say": "i would rather talk to you than spend another match angry at strangers urgg"
        }
      ],
      "next": "league-talk-after-reply"
    },
    "movie-pick": {
      "time": "02:02",
      "scene": "room",
      "expression": "neutral",
      "lines": [
        {
          "who": "Vanessa",
          "say": "actually, do you want to watch something together?"
        },
        {
          "who": "Vanessa",
          "say": "i've been scrolling through films for 20 mins"
        }
      ],
      "choices": [
        {
          "text": "Something scary.",
          "to": "movie-horror"
        },
        {
          "text": "A lesbian movie.",
          "to": "movie-debs"
        },
        {
          "text": "Something we’ve already seen.",
          "to": "movie-comfort"
        }
      ]
    },
    "movie-horror": {
      "time": "02:02",
      "scene": "room",
      "expression": "neutral",
      "lines": [
        {
          "who": "Vanessa",
          "say": "okay... i'm scared"
        }
      ],
      "choices": [
        {
          "text": "Same. I'll keep my lights on!",
          "to": "movie-horror-lamp"
        },
        {
          "text": "Scared already? We haven't even started it.",
          "to": "movie-horror-scared"
        }
      ]
    },
    "movie-debs": {
      "time": "02:02",
      "scene": "room",
      "expression": "neutral",
      "lines": [
        {
          "who": "Vanessa",
          "say": "yes please!! there's one i've been meaning to watch"
        }
      ],
      "choices": [
        {
          "text": "No opening tiktok during it!",
          "to": "movie-debs-watching"
        },
        {
          "text": "Have you seen it before?",
          "to": "movie-debs-again"
        }
      ]
    },
    "movie-comfort": {
      "time": "02:02",
      "scene": "room",
      "expression": "neutral",
      "lines": [
        {
          "who": "Vanessa",
          "say": "yeah, same. comfort movie"
        }
      ],
      "choices": [
        {
          "text": "Something funny.",
          "to": "movie-comfort-funny"
        },
        {
          "text": "I might talk over half of it. Is that okay?",
          "to": "movie-comfort-chat"
        }
      ]
    },
    "movie-end-horror": {
      "time": "02:02",
      "scene": "room",
      "expression": "neutral",
      "lines": [
        {
          "who": "Ella",
          "say": "I'm heading to bed. Goodnight, Vanessa."
        },
        {
          "who": "Vanessa",
          "say": "goodnight ella. speak tomorrow <3"
        }
      ],
      "ending": {
        "id": "movie-horror",
        "tag": "MOVIE NIGHT",
        "title": "Lights on",
        "text": "You finished the horror film together. The lights stay on all night",
        "hint": "Ask Vanessa to watch something together."
      }
    },
    "movie-end-debs": {
      "time": "02:02",
      "scene": "room",
      "expression": "neutral",
      "lines": [
        {
          "who": "Ella",
          "say": "I'm heading to bed. Goodnight, Vanessa."
        },
        {
          "who": "Vanessa",
          "say": "goodnight ella. speak tomorrow <3"
        }
      ],
      "ending": {
        "id": "movie-debs",
        "tag": "MOVIE NIGHT",
        "title": "Movie night",
        "text": "You watched a wlw film together, it was peak cinema. straights simply cannot compare...",
        "hint": "Ask Vanessa to watch something together."
      }
    },
    "movie-end-comfort": {
      "time": "02:02",
      "scene": "room",
      "expression": "neutral",
      "lines": [
        {
          "who": "Ella",
          "say": "I'm heading to bed. Goodnight, Vanessa."
        },
        {
          "who": "Vanessa",
          "say": "goodnight ella. speak tomorrow <3"
        }
      ],
      "ending": {
        "id": "movie-comfort",
        "tag": "MOVIE NIGHT",
        "title": "Same film, different rooms",
        "text": "An easy film and some company. You say goodnight at the credits",
        "hint": "Ask Vanessa to watch something together."
      }
    },
    "movie-horror-lamp": {
      "time": "02:02",
      "scene": "room",
      "expression": "soft",
      "lines": [
        {
          "who": "Vanessa",
          "say": "oh, well im not that scared girl"
        },
        {
          "who": "Vanessa",
          "say": "alright. three, two, one... go"
        }
      ],
      "next": "movie-during-horror"
    },
    "movie-horror-scared": {
      "time": "02:02",
      "scene": "room",
      "expression": "embarrassed",
      "lines": [
        {
          "who": "Vanessa",
          "say": "NO JUDGING BITCH"
        },
        {
          "who": "Vanessa",
          "say": "alright. three, two, one... go"
        }
      ],
      "next": "movie-during-horror"
    },
    "movie-debs-watching": {
      "time": "02:02",
      "scene": "room",
      "expression": "neutral",
      "lines": [
        {
          "who": "Vanessa",
          "say": "i would never open tiktok during a movie with you wth!!"
        },
        {
          "who": "Vanessa",
          "say": "alright. three, two, one... go"
        }
      ],
      "next": "movie-during-debs"
    },
    "movie-debs-again": {
      "time": "02:02",
      "scene": "room",
      "expression": "soft",
      "lines": [
        {
          "who": "Vanessa",
          "say": "no, just a few clips on twitter"
        },
        {
          "who": "Vanessa",
          "say": "alright. three, two, one... go"
        }
      ],
      "next": "movie-during-debs"
    },
    "movie-comfort-funny": {
      "time": "02:02",
      "scene": "room",
      "expression": "neutral",
      "lines": [
        {
          "who": "Vanessa",
          "say": "okay, nothing sad or drama for tonight!"
        },
        {
          "who": "Vanessa",
          "say": "alright. three, two, one... go"
        }
      ],
      "next": "movie-during-comfort"
    },
    "movie-comfort-chat": {
      "time": "02:02",
      "scene": "room",
      "expression": "soft",
      "lines": [
        {
          "who": "Vanessa",
          "say": "omg of course!! go ahead"
        },
        {
          "who": "Vanessa",
          "say": "alright. three, two, one... go"
        }
      ],
      "next": "movie-during-comfort"
    },
    "movie-during-horror": {
      "time": "02:02",
      "scene": "room",
      "expression": "neutral",
      "lines": [
        {
          "who": "Narrator",
          "say": "A few minutes into the film..."
        },
        {
          "who": "Vanessa",
          "say": "why is she going back in there. she was literally outside??"
        }
      ],
      "choices": [
        {
          "text": "I know. Just get in the fucking car.",
          "to": "movie-horror-agree"
        },
        {
          "text": "You're missing it. Look back at the screen.",
          "to": "movie-horror-look"
        },
        {
          "text": "I'm not enjoying this. Can we turn it off?",
          "to": "movie-horror-stop"
        }
      ]
    },
    "movie-horror-agree": {
      "time": "02:02",
      "scene": "room",
      "expression": "alarmed",
      "lines": [
        {
          "who": "Vanessa",
          "say": "exactly!! sorry i'm getting stressed. okay i'm watching"
        }
      ],
      "next": "movie-credits-horror"
    },
    "movie-horror-look": {
      "time": "02:02",
      "scene": "room",
      "expression": "alarmed",
      "lines": [
        {
          "who": "Vanessa",
          "say": "OH SHIT!!"
        }
      ],
      "next": "movie-credits-horror"
    },
    "movie-horror-stop": {
      "time": "02:02",
      "scene": "room",
      "expression": "defensive",
      "lines": [
        {
          "who": "Vanessa",
          "say": "yes please. i wasn't going to be the first one to say it"
        }
      ],
      "next": "movie-off"
    },
    "movie-during-debs": {
      "time": "02:02",
      "scene": "room",
      "expression": "neutral",
      "lines": [
        {
          "who": "Narrator",
          "say": "A few minutes into the film..."
        },
        {
          "who": "Vanessa",
          "say": "wait pause a sec. i missed what she said"
        }
      ],
      "choices": [
        {
          "text": "Paused. Where are you up to?",
          "to": "movie-debs-pause"
        },
        {
          "text": "Because you're messaging me about how pretty she is instead of watching.",
          "to": "movie-debs-distracted"
        },
        {
          "text": "Honestly, I'd rather just talk. Can we stop the film?",
          "to": "movie-debs-stop"
        }
      ]
    },
    "movie-debs-pause": {
      "time": "02:02",
      "scene": "room",
      "expression": "neutral",
      "lines": [
        {
          "who": "Vanessa",
          "say": "at the start of this scene. i'm there now. three, two, one..."
        }
      ],
      "next": "movie-credits-debs"
    },
    "movie-debs-distracted": {
      "time": "02:02",
      "scene": "room",
      "expression": "embarrassed",
      "lines": [
        {
          "who": "Vanessa",
          "say": "i know. sorry  rewinding ten seconds"
        }
      ],
      "next": "movie-credits-debs"
    },
    "movie-debs-stop": {
      "time": "02:02",
      "scene": "room",
      "expression": "soft",
      "lines": [
        {
          "who": "Vanessa",
          "say": "yeah, of course. pause it. what's on your mind?"
        }
      ],
      "next": "movie-off"
    },
    "movie-during-comfort": {
      "time": "02:02",
      "scene": "room",
      "expression": "neutral",
      "lines": [
        {
          "who": "Narrator",
          "say": "A few minutes into the film..."
        },
        {
          "who": "Vanessa",
          "say": "i haven't really been following this. how was your day?"
        }
      ],
      "choices": [
        {
          "text": "A bit bad, honestly. Can I tell you about it?",
          "to": "movie-comfort-day"
        },
        {
          "text": "I'll tell you after. I want to see this bit.",
          "to": "movie-comfort-watch"
        },
        {
          "text": "I'm not watching either. Let's turn it off and talk.",
          "to": "movie-comfort-stop"
        }
      ]
    },
    "movie-comfort-day": {
      "time": "02:02",
      "scene": "room",
      "expression": "soft",
      "lines": [
        {
          "who": "Vanessa",
          "say": "yeah. let me pause this. what happened?"
        }
      ],
      "next": "movie-off"
    },
    "movie-comfort-watch": {
      "time": "02:02",
      "scene": "room",
      "expression": "neutral",
      "lines": [
        {
          "who": "Vanessa",
          "say": "okay. i'll stop distracting you. message me at the credits"
        }
      ],
      "next": "movie-credits-comfort"
    },
    "movie-comfort-stop": {
      "time": "02:02",
      "scene": "room",
      "expression": "soft",
      "lines": [
        {
          "who": "Vanessa",
          "say": "done. i've closed it. you have my full attention!!"
        }
      ],
      "next": "movie-off"
    },
    "movie-credits-horror": {
      "time": "02:02",
      "scene": "room",
      "expression": "neutral",
      "lines": [
        {
          "who": "Narrator",
          "say": "Later, the credits begin to roll."
        }
      ],
      "choices": [
        {
          "text": "That was fun. I'm off to bed!",
          "to": "movie-end-horror"
        },
        {
          "text": "Chat a bit longer?",
          "to": "movie-stay"
        }
      ]
    },
    "movie-credits-debs": {
      "time": "02:02",
      "scene": "room",
      "expression": "neutral",
      "lines": [
        {
          "who": "Narrator",
          "say": "Later, the credits begin to roll."
        }
      ],
      "choices": [
        {
          "text": "That was fun. I'm off to bed!",
          "to": "movie-end-debs"
        },
        {
          "text": "Chat a bit longer?",
          "to": "movie-stay"
        }
      ]
    },
    "movie-credits-comfort": {
      "time": "02:02",
      "scene": "room",
      "expression": "neutral",
      "lines": [
        {
          "who": "Narrator",
          "say": "Later, the credits begin to roll."
        }
      ],
      "choices": [
        {
          "text": "That was fun. I'm off to bed!",
          "to": "movie-end-comfort"
        },
        {
          "text": "Chat a bit longer?",
          "to": "movie-stay"
        }
      ]
    },
    "movie-stay": {
      "time": "02:02",
      "scene": "room",
      "expression": "neutral",
      "lines": [
        {
          "who": "Vanessa",
          "say": "yeah, sure i'm still here!!"
        },
        {
          "who": "Ella",
          "say": "Let's talk gossip..."
        },
        {
          "who": "Vanessa",
          "say": "LET'S GO!!"
        }
      ],
      "next": "movie-off"
    },
    "movie-off": {
      "time": "02:02",
      "scene": "room",
      "expression": "neutral",
      "lines": [
        {
          "who": "Narrator",
          "say": "You close the film and keep messaging."
        },
        {
          "who": "Vanessa",
          "say": "okay. what were you going to tell me?"
        }
      ],
      "ending": {
        "id": "movie-still-talking",
        "tag": "MOVIE NIGHT",
        "title": "The film can wait",
        "text": "You end up talking instead.",
        "hint": "Choose talking over finishing the film, or keep messaging after the credits."
      }
    },
    "cat-wait": {
      "time": "02:39",
      "scene": "parking",
      "expression": "alarmed",
      "phone": "BATTERY: 2%\nSELLER: around the back",
      "lines": [
        {
          "who": "Vanessa",
          "say": "he says he's behind the building"
        },
        {
          "who": "Ella",
          "say": "Don't go back there. Get back onto the main road."
        },
        {
          "who": "Vanessa",
          "say": "yeah. okay. im leaving"
        }
      ],
      "next": "cat-no-reply"
    },
    "cat-no-reply": {
      "time": "02:40",
      "scene": "parking",
      "expression": "alarmed",
      "phone": "BATTERY: 1%",
      "lines": [
        {
          "who": "Narrator",
          "say": "Footsteps follow her as she reaches the gate."
        },
        {
          "who": "Vanessa",
          "say": "wait"
        },
        {
          "who": "Narrator",
          "say": "The typing dots appear, then disappear."
        },
        {
          "who": "Ella",
          "say": "Vanessa?"
        },
        {
          "who": "Ella",
          "say": "Pick up. Please."
        },
        {
          "who": "Narrator",
          "say": "The call rings until it cuts off."
        }
      ],
      "next": "cat-over"
    }
  },
  "revision": "movie-choices-20261124",
  "characterOptions": {
    "class": [
      "witch",
      "knight",
      "bard",
      "assassin"
    ],
    "ability": [
      "animals",
      "blink",
      "truth",
      "invisible"
    ],
    "flaw": [
      "shiny",
      "sleepy",
      "dramatic",
      "curious"
    ],
    "item": [
      "gloss",
      "credit",
      "snack",
      "camera"
    ],
    "souvenir": [
      "star",
      "bell",
      "ribbon"
    ],
    "badge": [
      "guild"
    ],
    "rule": [
      "ask-first",
      "tell-me",
      "treasure-split",
      "hot-npcs"
    ],
    "role": [
      "bodyguard",
      "distraction",
      "companion",
      "scout"
    ],
    "supplies": [
      "balanced-kit",
      "healing-kit",
      "focus-kit"
    ]
  },
  "characterLabels": {
    "witch": "Witch",
    "knight": "Knight",
    "bard": "Bard",
    "animals": "Animal whisperer",
    "blink": "Tiny teleport",
    "truth": "Lie detector",
    "shiny": "Distracted by shiny things",
    "sleepy": "Always sleepy",
    "dramatic": "Extremely dramatic",
    "gloss": "Lip gloss",
    "snack": "Emergency snack",
    "star": "Paper star",
    "bell": "Tiny bell",
    "ribbon": "Pink ribbon",
    "assassin": "Assassin",
    "invisible": "Brief invisibility",
    "curious": "Dangerously curious",
    "credit": "Credit card",
    "camera": "Instant camera",
    "guild": "Moonlight Guild seal",
    "hot-npcs": "No quests from hot women",
    "bodyguard": "Bodyguard",
    "distraction": "Distraction",
    "companion": "Companion",
    "scout": "Scout",
    "balanced-kit": "Travel kit: 2 healing + 1 shield potion",
    "healing-kit": "Travel kit: 3 healing potions",
    "focus-kit": "Travel kit: 1 healing + 2 shield potions",
    "ask-first": "Ask before touching suspicious things",
    "tell-me": "Tell me if something goes wrong",
    "treasure-split": "Treasure is 50/50"
  },
  "characterFieldLabels": {
    "class": "Class",
    "ability": "Ability",
    "flaw": "Flaw",
    "item": "Item",
    "souvenir": "Keepsake",
    "badge": "Guild",
    "rule": "Party rule",
    "role": "Vanessa’s role",
    "supplies": "Supplies"
  },
  "archivedNodes": {
    "tiktok": {
      "time": "02:43",
      "scene": "room",
      "lines": [
        {
          "who": "Narrator",
          "say": "Ella considers what to say."
        }
      ],
      "expression": "defensive",
      "phone": "FOR YOU\njust one more video",
      "choices": [
        {
          "text": "You’ve sent me nine videos in 2 minutes.",
          "to": "tiktok-after-reply"
        },
        {
          "text": "How have you found this many videos already?",
          "to": "tiktok-other-reply"
        }
      ]
    },
    "tiktok-last": {
      "time": "02:48",
      "scene": "room",
      "lines": [
        {
          "who": "Vanessa",
          "say": "okay. last one"
        },
        {
          "who": "Narrator",
          "say": "The next video is somehow even more relevant than the last."
        },
        {
          "who": "Vanessa",
          "say": "hmmm, this one doesn't count i think"
        }
      ],
      "choices": [
        {
          "text": "Close the app.",
          "to": "tiktok-close"
        },
        {
          "text": "Fine. This one and then we’re done.",
          "to": "tiktok-hole"
        }
      ],
      "expression": "scheming"
    },
    "tiktok-close": {
      "time": "02:55",
      "scene": "room",
      "lines": [
        {
          "who": "Narrator",
          "say": "TikTok closes. The silence is scary."
        },
        {
          "who": "Vanessa",
          "say": "what am i supposed to do now"
        }
      ],
      "expression": "tired",
      "choices": [
        {
          "text": "Go to sleep probably?",
          "to": "tiktok-close-after-reply"
        },
        {
          "text": "Experience a thought. I dare you.",
          "to": "tiktok-close-other-reply"
        }
      ]
    },
    "tiktok-hole": {
      "time": "04:39",
      "scene": "room",
      "lines": [
        {
          "who": "Narrator",
          "say": "“One more” turns out to be a flexible unit of time."
        },
        {
          "who": "Vanessa",
          "say": "oh shit it's getting bright outside already"
        }
      ],
      "expression": "tired",
      "choices": [
        {
          "text": "That’s not outside. You turned the screen brightness up.",
          "to": "tiktok-hole-after-reply"
        },
        {
          "text": "Please tell me that’s just your screen brightness.",
          "to": "tiktok-hole-other-reply"
        }
      ]
    },
    "tiktok-song": {
      "time": "03:01",
      "scene": "room",
      "lines": [
        {
          "who": "Narrator",
          "say": "Ella considers what to say."
        }
      ],
      "expression": "soft",
      "choices": [
        {
          "text": "Let's exchange a TikTok song.",
          "to": "tiktok-song-after-reply"
        },
        {
          "text": "One song each. No videos.",
          "to": "tiktok-song-other-reply"
        }
      ]
    },
    "tiktok-after-reply": {
      "time": "02:43",
      "scene": "room",
      "lines": [
        {
          "who": "Vanessa",
          "say": "they’re relevant"
        }
      ],
      "expression": "defensive",
      "phone": "FOR YOU\njust one more video",
      "choices": [
        {
          "text": "One was a dog clapping and talking.",
          "to": "tiktok-after-reply-after-reply"
        },
        {
          "text": "How have you found this many videos already?",
          "to": "tiktok-after-reply-other-reply"
        }
      ]
    },
    "tiktok-other-reply": {
      "time": "02:43",
      "scene": "room",
      "lines": [
        {
          "who": "Vanessa",
          "say": "i’m a talented doomscroller"
        }
      ],
      "expression": "defensive",
      "phone": "FOR YOU\njust one more video",
      "next": "tiktok-after-reply"
    },
    "tiktok-close-after-reply": {
      "time": "02:55",
      "scene": "room",
      "lines": [
        {
          "who": "Vanessa",
          "say": "okay whatever..."
        }
      ],
      "ending": {
        "id": "scroll-free",
        "tag": "THE TIKTOK ROUTE",
        "title": "Released From the Algorithm",
        "text": "The app is closed. Vanessa has regained her attention span for the night.\n\nElla does not receive any more amazing tiktoks.",
        "hint": "Help her close TikTok without replacing it with another video."
      },
      "expression": "tired"
    },
    "tiktok-close-other-reply": {
      "time": "02:55",
      "scene": "room",
      "lines": [
        {
          "who": "Vanessa",
          "say": "that sounds like a hostile environment"
        }
      ],
      "expression": "tired",
      "next": "tiktok-close-after-reply"
    },
    "tiktok-hole-after-reply": {
      "time": "04:39",
      "scene": "room",
      "lines": [
        {
          "who": "Vanessa",
          "say": "okay queen. point taken"
        }
      ],
      "ending": {
        "id": "scroll-loop",
        "tag": "THE TIKTOK ROUTE",
        "title": "The Scroll Has No Bottom",
        "text": "There was another video. Then another. Then another.\n\nVanessa is physically still in the room, but mentally she belongs to her TikTok FYP.",
        "hint": "Trust the promise that the next video really is the last."
      },
      "expression": "tired"
    },
    "tiktok-hole-other-reply": {
      "time": "04:39",
      "scene": "room",
      "lines": [
        {
          "who": "Vanessa",
          "say": "i no longer trust my own self"
        }
      ],
      "expression": "tired",
      "next": "tiktok-hole-after-reply"
    },
    "tiktok-song-after-reply": {
      "time": "03:01",
      "scene": "room",
      "lines": [
        {
          "who": "Vanessa",
          "say": "and a TikTok video or no"
        }
      ],
      "expression": "soft",
      "choices": [
        {
          "text": "No.",
          "to": "tiktok-song-after-reply-after-reply"
        },
        {
          "text": "One song each. No videos.",
          "to": "tiktok-song-after-reply-other-reply"
        }
      ]
    },
    "tiktok-song-other-reply": {
      "time": "03:01",
      "scene": "room",
      "lines": [
        {
          "who": "Vanessa",
          "say": "you know me so well urg"
        }
      ],
      "expression": "soft",
      "next": "tiktok-song-after-reply"
    },
    "tiktok-after-reply-after-reply": {
      "time": "02:43",
      "scene": "room",
      "lines": [
        {
          "who": "Vanessa",
          "say": "and now you know dogs can clap"
        }
      ],
      "choices": [
        {
          "text": "Send your LAST one, then close it.",
          "to": "tiktok-last"
        },
        {
          "text": "Keep sending more, your tiktoks are amazing!!",
          "to": "tiktok-hole"
        },
        {
          "text": "Trade one song with me instead.",
          "to": "tiktok-song"
        }
      ],
      "expression": "defensive",
      "phone": "FOR YOU\njust one more video"
    },
    "tiktok-after-reply-other-reply": {
      "time": "02:43",
      "scene": "room",
      "lines": [
        {
          "who": "Vanessa",
          "say": "i’m an extremely talented researcher"
        }
      ],
      "expression": "defensive",
      "phone": "FOR YOU\njust one more video",
      "next": "tiktok-after-reply-after-reply"
    },
    "tiktok-song-after-reply-after-reply": {
      "time": "03:01",
      "scene": "room",
      "lines": [
        {
          "who": "Narrator",
          "say": "For once, the next thing playing was chosen by a person."
        }
      ],
      "ending": {
        "id": "playlist",
        "tag": "THE MUSIC DETOUR",
        "title": "A Better Kind of Loop",
        "text": "Two songs were enough to distract Vanessa.\n\nThe scrolling stops. The conversation gets better. This was a much nicer use of being awake.",
        "hint": "There is another way to share something through a phone. Try music."
      },
      "expression": "soft"
    },
    "tiktok-song-after-reply-other-reply": {
      "time": "03:01",
      "scene": "room",
      "lines": [
        {
          "who": "Vanessa",
          "say": "you know me so well urg"
        }
      ],
      "expression": "soft",
      "next": "tiktok-song-after-reply-after-reply"
    }
  },
  "nodeAliases": {
    "character-invite": "movie-pick",
    "character-promise": "movie-pick",
    "character-class": "movie-pick",
    "character-witch": "movie-pick",
    "character-knight": "movie-pick",
    "character-bard": "movie-pick",
    "character-ability": "movie-pick",
    "character-flaw": "movie-pick",
    "character-equipment": "movie-pick",
    "character-depart": "movie-pick",
    "character-briefing": "movie-pick",
    "character-forest": "movie-pick",
    "character-moth": "movie-pick",
    "character-moth-compliment": "movie-pick",
    "character-lie": "movie-pick",
    "character-blink": "movie-pick",
    "character-song": "movie-pick",
    "character-gate-nice": "movie-pick",
    "character-gate-open": "movie-pick",
    "character-shiny": "movie-pick",
    "character-rest": "movie-pick",
    "character-dramatic": "movie-pick",
    "character-bridge": "movie-pick",
    "character-troll-snack": "movie-pick",
    "character-troll-gloss": "movie-pick",
    "character-troll-knight": "movie-pick",
    "character-troll-witch": "movie-pick",
    "character-troll-talk": "movie-pick",
    "character-tower": "movie-pick",
    "character-mirror-negotiate": "movie-pick",
    "character-mirror-plan": "movie-pick",
    "character-moon-blink": "movie-pick",
    "character-moon-owl": "movie-pick",
    "character-moon-truth": "movie-pick",
    "character-moon-song": "movie-pick",
    "character-moon-flatter": "movie-pick",
    "character-mirror-wish": "movie-pick",
    "character-invite-mirror": "movie-pick",
    "character-lamp": "movie-pick",
    "character-return": "movie-pick",
    "character-ending-home": "movie-pick",
    "character-ending-sleep": "movie-pick",
    "character-ending-sequel": "movie-pick",
    "character-ending-reroll": "movie-pick",
    "character-party": "movie-pick",
    "character-bodyguard": "movie-pick",
    "character-distraction": "movie-pick",
    "character-companion": "movie-pick",
    "character-party-rule": "movie-pick",
    "character-rule-touch": "movie-pick",
    "character-rule-honest": "movie-pick",
    "character-rule-stay": "movie-pick",
    "character-market": "movie-pick",
    "character-market-cat": "movie-pick",
    "character-market-truth": "movie-pick",
    "character-market-browse": "movie-pick",
    "character-market-offer": "movie-pick",
    "character-review-honest": "movie-pick",
    "character-review-cat": "movie-pick",
    "character-review-bargain": "movie-pick",
    "character-keepsake": "movie-pick",
    "character-star": "movie-pick",
    "character-bell": "movie-pick",
    "character-ribbon": "movie-pick",
    "character-lost-letter": "movie-pick",
    "character-letter-read": "movie-pick",
    "character-letter-pin": "movie-pick",
    "character-letter-theatre": "movie-pick",
    "character-letter-company": "movie-pick",
    "character-letter-excuse": "movie-pick",
    "character-letter-bow": "movie-pick",
    "character-troll-question": "movie-pick",
    "character-troll-reset": "movie-pick",
    "character-troll-listen": "movie-pick",
    "character-troll-review": "movie-pick",
    "character-troll-vouch": "movie-pick",
    "character-troll-helpful": "movie-pick",
    "character-camp": "movie-pick",
    "character-camp-kind": "movie-pick",
    "character-camp-roast": "movie-pick",
    "character-camp-ability": "movie-pick",
    "character-camp-question": "movie-pick",
    "character-camp-control": "movie-pick",
    "character-camp-outfit": "movie-pick",
    "character-camp-invited": "movie-pick",
    "character-camp-wish": "movie-pick",
    "character-wish-tell": "movie-pick",
    "character-wish-later": "movie-pick",
    "character-wish-moon": "movie-pick",
    "character-curtains": "movie-pick",
    "character-stairs": "movie-pick",
    "character-door-inspect": "movie-pick",
    "character-door-star": "movie-pick",
    "character-door-bell": "movie-pick",
    "character-door-ribbon": "movie-pick",
    "character-door-official": "movie-pick",
    "character-door-paperwork": "movie-pick",
    "character-door-window": "movie-pick",
    "character-door-skill": "movie-pick",
    "character-door-witch": "movie-pick",
    "character-door-knight": "movie-pick",
    "character-door-bard": "movie-pick",
    "character-door-handle": "movie-pick",
    "character-door-last": "movie-pick",
    "character-pep-kind": "movie-pick",
    "character-pep-tease": "movie-pick",
    "character-pep-hand": "movie-pick",
    "character-mirror-explain": "movie-pick",
    "character-mirror-test": "movie-pick",
    "character-moon-carry": "movie-pick",
    "character-carry-together": "movie-pick",
    "character-carry-ella": "movie-pick",
    "character-carry-vanessa": "movie-pick",
    "character-homeward": "movie-pick",
    "character-review-control": "movie-pick",
    "character-review-company": "movie-pick",
    "character-review-admin": "movie-pick",
    "character-before-return": "movie-pick",
    "character-quiet-minute": "movie-pick",
    "character-souvenir-last": "movie-pick",
    "character-souvenir-star": "movie-pick",
    "character-souvenir-bell": "movie-pick",
    "character-souvenir-ribbon": "movie-pick",
    "character-souvenir-keep": "movie-pick",
    "character-troll-credit": "movie-pick",
    "character-assassin": "movie-pick",
    "character-invisible-gate": "movie-pick",
    "character-curious-sign": "movie-pick",
    "character-curious-second": "movie-pick",
    "character-curious-leave": "movie-pick",
    "character-troll-camera": "movie-pick",
    "character-guild-note": "movie-pick",
    "character-guild-contract": "movie-pick",
    "character-guild-contact": "movie-pick",
    "character-guild-roof": "movie-pick",
    "character-guild-shadow": "movie-pick",
    "character-guild-invisible": "movie-pick",
    "character-guild-pigeon": "movie-pick",
    "character-guild-distraction": "movie-pick",
    "character-guild-nest": "movie-pick",
    "character-guild-button": "movie-pick",
    "character-guild-drawing": "movie-pick",
    "character-guild-photo": "movie-pick",
    "character-guild-delivery": "movie-pick",
    "character-guild-pass": "movie-pick",
    "character-door-assassin": "movie-pick",
    "character-door-guild": "movie-pick",
    "character-door-invisible": "movie-pick",
    "character-moon-invisible": "movie-pick",
    "character-moon-camera": "movie-pick",
    "character-scout-plan": "movie-pick",
    "character-rule-hot": "movie-pick",
    "character-scout-crossing": "movie-pick",
    "character-scout-home": "movie-pick",
    "character-market-approach": "movie-pick",
    "character-lantern-woman": "movie-pick",
    "character-lantern-rule": "movie-pick",
    "character-lantern-crate": "movie-pick",
    "character-lantern-tease": "movie-pick",
    "character-backup-weapon": "movie-pick",
    "character-weapon-away": "movie-pick",
    "character-weapon-report": "movie-pick",
    "character-weapon-regret": "movie-pick",
    "character-crossing-approach": "movie-pick",
    "character-tower-approach": "movie-pick",
    "character-scout-tower": "movie-pick",
    "character-home-approach": "movie-pick",
    "character-battle-shop": "movie-pick",
    "character-battle-shop-packed": "movie-pick",
    "character-battle-offer": "movie-pick",
    "character-battle-fight": "movie-pick",
    "character-battle-pause": "movie-pick",
    "character-battle-win": "movie-pick",
    "character-battle-loss": "movie-pick",
    "character-ready": "movie-pick",
    "character-check-pack": "movie-pick",
    "character-ready-together": "movie-pick",
    "character-step-into-forest": "movie-pick",
    "character-gate-registration": "movie-pick",
    "character-moth-ella-compliment": "movie-pick",
    "character-door-route-check": "movie-pick",
    "character-window-assess": "movie-pick",
    "character-battle-outfit-kind": "movie-pick",
    "character-battle-outfit-tease": "movie-pick",
    "character-battle-vanish": "movie-pick",
    "character-guild-thanks": "movie-pick",
    "character-battle-check-vanish": "movie-pick",
    "character-market-stock": "movie-pick",
    "character-scout-market": "movie-pick",
    "character-market-share": "movie-pick",
    "character-share-keepsake": "movie-pick",
    "character-share-moon": "movie-pick",
    "movie-snack-horror": "movie-during-horror",
    "movie-nosnack-horror": "movie-during-horror",
    "movie-wait-horror": "movie-during-horror",
    "movie-ready-horror": "movie-during-horror",
    "movie-liked-horror": "movie-end-horror",
    "movie-commentary-horror": "movie-end-horror",
    "movie-snack-debs": "movie-during-debs",
    "movie-nosnack-debs": "movie-during-debs",
    "movie-wait-debs": "movie-during-debs",
    "movie-ready-debs": "movie-during-debs",
    "movie-liked-debs": "movie-end-debs",
    "movie-commentary-debs": "movie-end-debs",
    "movie-snack-comfort": "movie-during-comfort",
    "movie-nosnack-comfort": "movie-during-comfort",
    "movie-wait-comfort": "movie-during-comfort",
    "movie-ready-comfort": "movie-during-comfort",
    "movie-liked-comfort": "movie-end-comfort",
    "movie-commentary-comfort": "movie-end-comfort",
    "movie-debs-devon": "movie-debs",
    "movie-comfort-pick": "movie-comfort"
  },
  "buildAliases": {
    "item": {
      "fish": "credit"
    }
  },
  "features": {
    "evilVanessaBattle": false
  },
  "battle": {
    "maxHP": 60,
    "bossHP": 100,
    "healingAmount": 24,
    "kits": {
      "basic": {
        "healing": 1,
        "shield": 0
      },
      "balanced-kit": {
        "healing": 2,
        "shield": 1
      },
      "healing-kit": {
        "healing": 3,
        "shield": 0
      },
      "focus-kit": {
        "healing": 1,
        "shield": 2
      }
    },
    "intents": [
      {
        "id": "doomscroll",
        "name": "Doomscroll Hex",
        "label": "Doomscroll Hex · 8 damage",
        "damage": 8,
        "effect": "doomscroll",
        "say": "Evil Vanessa sends a spiral of cursed notifications towards Ella.",
        "taunts": [
          "just one more scroll. what could it cost?",
          "you can stop whenever you want. allegedly."
        ]
      },
      {
        "id": "piercing",
        "name": "Piercing Damage",
        "label": "Piercing Damage · two bolts, 12 total damage",
        "damage": 12,
        "effect": "piercing",
        "say": "Two silver bolts fire from Evil Vanessa’s chest piercings.",
        "taunts": [
          "piercing damage. i have been waiting to say that.",
          "these are not decorative. well. not exclusively."
        ],
        "reaction": "okay, mine don't do that!!"
      },
      {
        "id": "mirror",
        "name": "Mirror, Mirror",
        "label": "Mirror, Mirror · double strike, 14 total damage",
        "damage": 14,
        "effect": "mirror",
        "say": "A mirror double appears beside her. Both Vanessas strike in sync.",
        "taunts": [
          "one of me was clearly not enough of a problem.",
          "double the vanessa. deeply unfair. i know."
        ]
      },
      {
        "id": "lesbian",
        "name": "Lesbian Beam",
        "label": "Lesbian Beam · charging 20 damage. Guard, dodge or shield!",
        "damage": 20,
        "effect": "lesbian",
        "say": "Evil Vanessa releases a brilliant orange, white and pink beam.",
        "taunts": [
          "i would like to thank women. now hold still.",
          "powered by lesbianism and an unreasonable amount of spite."
        ],
        "reaction": "I would probably fall in love with my own clone"
      }
    ],
    "opening": "Evil Vanessa has the moon. Ella has the first move. Read the next attack before choosing.",
    "messages": {
      "strike": "{move}. Ella deals {damage} damage.",
      "special": "{move} deals {damage} damage.",
      "ability": "{move} deals {damage} damage.",
      "guard": "Ella guards. The next hit is reduced by up to 14 damage.",
      "heal": "Ella drinks a healing potion and restores {amount} HP.",
      "enemyHit": "{attack} Ella takes {damage} damage.",
      "dodge": "{attack} Ella dodges it completely.",
      "roleBodyguard": "Vanessa steps in with her shield and absorbs 4 damage.",
      "roleDistraction": "Vanessa distracts her double. The next hit is 4 damage weaker.",
      "roleCompanion": "Vanessa steadies Ella and restores 4 HP.",
      "roleScout": "Vanessa spots an opening. Her warning costs Evil Vanessa 4 HP.",
      "win": "Evil Vanessa drops to zero HP. She is absolutely not leaving without a speech.",
      "lose": "The cursed sigil casts Ella out of the arena. Retry the duel or try diplomacy.",
      "shield": "Ella drinks a shield potion. The next two enemy attacks are blocked completely.",
      "shieldBlock": "The potion shield absorbs the entire attack."
    },
    "classMoves": {
      "witch": {
        "name": "Moonfire",
        "damage": 25,
        "strike": 12,
        "effect": "witch"
      },
      "knight": {
        "name": "Shieldbreaker",
        "damage": 24,
        "strike": 14,
        "effect": "knight"
      },
      "bard": {
        "name": "Final chorus",
        "damage": 23,
        "strike": 11,
        "effect": "bard"
      },
      "assassin": {
        "name": "Shadow cut",
        "damage": 21,
        "strike": 12,
        "effect": "assassin"
      }
    },
    "abilityMoves": {
      "animals": {
        "name": "Tower owl",
        "damage": 9
      },
      "blink": {
        "name": "Tiny teleport",
        "damage": 10
      },
      "truth": {
        "name": "Read her bluff",
        "damage": 10
      },
      "invisible": {
        "name": "Vanish and strike",
        "damage": 10
      }
    },
    "rulesVersion": 2,
    "specialCooldown": 1,
    "abilityCooldown": 2,
    "playerTaunts": {
      "strike": "i preferred you before you learnt where the attack button was.",
      "special": "that was excessive. excellent form. deeply rude.",
      "ability": "using your actual abilities. desperate behaviour.",
      "guard": "you cannot spend the whole fight being sensible.",
      "heal": "drinking during my villain arc?",
      "shield": "oh. now you have boundaries."
    },
    "chestAnchors": [
      {
        "x": 0.445,
        "y": 0.328
      },
      {
        "x": 0.59,
        "y": 0.328
      }
    ],
    "startLines": [
      {
        "who": "Vanessa",
        "say": "i’m on your side. aim at the one with the evil in her name."
      }
    ]
  }
};
