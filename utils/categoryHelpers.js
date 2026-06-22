const categoryMap = new Map([
  ["cleansers", "Cleansers"],
  ["oil cleansers", "Cleansers"],
  ["balm cleansers", "Cleansers"],
  ["foam cleansers", "Cleansers"],
  ["powder cleansers", "Cleansers"],
  ["toners", "Toners / Essences / Pads"],
  ["essences", "Toners / Essences / Pads"],
  ["pads", "Toners / Essences / Pads"],
  ["serums", "Serums / Ampoules / Mists"],
  ["ampoules", "Serums / Ampoules / Mists"],
  ["mists", "Serums / Ampoules / Mists"],
  ["creams", "Creams / Gels / Moisturizers / Spot"],
  ["gels", "Creams / Gels / Moisturizers / Spot"],
  ["moisturizers", "Creams / Gels / Moisturizers / Spot"],
  ["spot", "Creams / Gels / Moisturizers / Spot"],
  ["eye care", "Eye Care"],
  ["eye", "Eye Care"],
  ["sunscreens", "Sunscreens"],
  ["sun sticks", "Sunscreens"],
  ["sun cushions", "Sunscreens"],
  ["makeup", "Makeup"],
  ["body", "Body Products"],
  ["body products", "Body Products"],
  ["masks", "Masks"],
  ["additional products", "Serums / Ampoules / Mists"],
]);

function mapCategoryName(rawCategory) {
  const value = String(rawCategory || "").trim().toLowerCase();
  if (!value) {
    return null;
  }

  for (const [keyword, category] of categoryMap.entries()) {
    if (value.includes(keyword)) {
      return category;
    }
  }

  return null;
}

module.exports = {
  mapCategoryName,
};
