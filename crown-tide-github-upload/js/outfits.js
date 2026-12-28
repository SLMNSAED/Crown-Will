// The clothes of the captain. Each one is an own model (tools/blender/extra.py); they only change the looks.
// at = finished chapters before it can be bought
export const OUTFITS = {
  coat: { name: 'Captain\'s Coat', text: 'The coat you started with.', model: 'hero', cost: 0, at: 0 },
  beach: { name: 'Island Shirt', text: 'Flowers, sun and a lot of sand.', model: 'suit_beach', cost: 150, at: 2 },
  snow: { name: 'Snow Coat', text: 'Fur from Frostbell. Very warm.', model: 'suit_snow', cost: 350, at: 7 },
  desert: { name: 'Desert Cloak', text: 'Keeps the sand of the dunes out.', model: 'suit_desert', cost: 450, at: 8 },
  party: { name: 'Party Suit', text: 'For a wedding you were not invited to.', model: 'suit_party', cost: 900, at: 19 },
  sam: { name: 'Blossom Robe', text: 'The robe of the warriors of Blossom Isle.', model: 'suit_sam', cost: 1100, at: 20 },
  king: { name: 'Mantle of the Sea', text: 'Dark, heavy, with a lot of gold.', model: 'suit_king', cost: 1800, at: 22 },
};