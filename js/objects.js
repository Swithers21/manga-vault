// Things to put on a shelf between the books: how wide and tall they are (centimeters). Their pictures are made in 3D, in
// tools/rooms/things.py.
const O = (t, k, w, h) => ({t, w, h, svg: `<img src="things/${k}.webp" alt="" draggable="false">`});
export const OBJECTS = {
  cat: O("Sleeping cat", "cat", 22, 10),
  plant: O("Trailing plant", "plant", 16, 18),
  cactus: O("Little cactus", "cactus", 9, 13),
  lantern: O("Paper lantern", "lantern", 11, 16),
  photo: O("Framed print", "photo", 13, 16),
  globe: O("Globe", "globe", 16, 20),
  mug: O("Coffee mug", "mug", 11, 9.5),
  capsule: O("Capsule toy", "capsule", 7, 7),
  daruma: O("Daruma", "daruma", 10, 11),
  bookend: O("Bookend", "bookend", 8, 14),
  candle: O("Candle", "candle", 8, 11),
  clock: O("Alarm clock", "clock", 12, 14),
  robot: O("Toy robot", "robot", 12, 18)
};
