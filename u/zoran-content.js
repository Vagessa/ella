/* Editable art, eye/mouth positions and sounds. All paths are relative to u/.
 * Keep IDs stable to retain saved preferences. See ZORAN-ASSETS.md.
 */
window.ZORAN_CONTENT={
  "name": "Zoran",
  "background": "zoran-art/zoran-room.webp",
  "poses": {
    "idle": "zoran-art/zoran-idle.webp",
    "pet": "zoran-art/zoran-pet.webp",
    "play": "zoran-art/zoran-play.webp",
    "snack": "zoran-art/zoran-snack.webp",
    "trick": "zoran-art/zoran-trick.webp",
    "meow": "zoran-art/zoran-meow.webp"
  },
  "eyes": {
    "enabled": true,
    "mode": "aligned",
    "allowedPoses": [
      "idle",
      "meow"
    ],
    "pupilImage": "zoran-art/pupils.png",
    "whiteImage": "zoran-art/eye-white.png",
    "center": {
      "x": 0.526,
      "y": 0.352
    },
    "left": {
      "x": 0.371,
      "y": 0.419
    },
    "right": {
      "x": 0.629,
      "y": 0.419
    },
    "width": 0.075,
    "height": 0.085
  },
  "mouth": {
    "x": 0.53,
    "y": 0.415,
    "radius": 0.16
  },
  "fishImage": "zoran-art/fish.png",
  "sounds": {
    "meow": "zoran.meow"
  },
  "toys": [
    {
      "id": "ball",
      "name": "Ball",
      "image": "zoran-art/ball.png"
    },
    {
      "id": "mouse",
      "name": "Mouse",
      "image": "zoran-art/mouse.png"
    },
    {
      "id": "feather",
      "name": "Feather",
      "image": "zoran-art/feather.png"
    }
  ],
  "hats": [
    {
      "id": "bow",
      "name": "Blue bow",
      "image": "zoran-art/blue-bow.png",
      "aligned": true,
      "thumbnail": {
        "x": 0.521,
        "y": 0.165,
        "scale": 2.8
      }
    },
    {
      "id": "glasses",
      "name": "Glasses",
      "image": "zoran-art/glasses.png",
      "aligned": true,
      "thumbnail": {
        "x": 0.524,
        "y": 0.353,
        "scale": 3
      }
    }
  ],
  "tricks": [
    {
      "id": "spin",
      "name": "Spin"
    },
    {
      "id": "meow",
      "name": "Meow"
    },
    {
      "id": "dramatic",
      "name": "Be dramatic"
    }
  ],
  "meows": [
    "hi ella!",
    "meow?",
    "mrrrow.",
    "purrr…",
    "nyaa!",
    "mreow!"
  ],
  "messages": {
    "start": "mrrp?",
    "pickup": "MEOW?",
    "feed": "nom nom nom...",
    "missed": "meow?"
  },
  "help": {
    "pickedFish": "Picked up fish. Drag to Zoran’s mouth."
  }
};
