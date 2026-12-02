export const behavior = {
  label: "Lake District Fell color-ramp controls",
  mounts: ["fell-ramp-controls"],
  config: {
    layerId: "1a234b5c488-layer-2",
    heightField: "Metres",
    prominenceField: "Drop_",
    minHeight: 37,
    maxHeight: 978.07,
    minProminence: 0,
    maxProminence: 912.2
  }
};

export default async function install(app) {
  const root = app.getMount("fell-ramp-controls");
  const layer = app.layers[app.config.layerId];
  if (!layer) {
    throw new Error("Lake District Fells layer is not available.");
  }
  await layer.load();

  const ramps = {
    blueRed: {
      label: "Blue → Red",
      description: "Cool low prominence to warm high prominence",
      stops: ["#2166ac", "#f7f7f7", "#b2182b"]
    },
    blueYellowRed: {
      label: "Blue → Yellow → Red",
      description: "Strong contrast across the full range",
      stops: ["#2166ac", "#ffffbf", "#d73027"]
    },
    purpleOrange: {
      label: "Purple → Orange",
      description: "Alternative diverging palette",
      stops: ["#542788", "#f7f7f7", "#d95f0e"]
    }
  };

  const panel = document.createElement("calcite-panel");
  panel.setAttribute("heading", "Prominence color ramp");
  panel.setAttribute("description", "Triangle size represents height; fill represents prominence.");
  panel.style.setProperty("--calcite-color-brand", "var(--app-accent)");

  const selectLabel = document.createElement("calcite-label");
  selectLabel.textContent = "Choose a ramp";
  const select = document.createElement("calcite-select");
  select.setAttribute("label", "Prominence color ramp");
  Object.entries(ramps).forEach(([value, ramp]) => {
    const option = document.createElement("calcite-option");
    option.value = value;
    option.textContent = ramp.label;
    if (value === "blueRed") option.selected = true;
    select.append(option);
  });
  selectLabel.append(select);

  const samplesTitle = document.createElement("p");
  samplesTitle.textContent = "Color samples";
  samplesTitle.style.margin = "12px 0 6px";
  samplesTitle.style.fontWeight = "600";

  const sampleRow = document.createElement("div");
  sampleRow.style.display = "flex";
  sampleRow.style.gap = "8px";
  sampleRow.style.alignItems = "stretch";

  const lowChip = document.createElement("calcite-chip");
  lowChip.setAttribute("appearance", "outline");
  const midChip = document.createElement("calcite-chip");
  midChip.setAttribute("appearance", "outline");
  const highChip = document.createElement("calcite-chip");
  highChip.setAttribute("appearance", "outline");
  sampleRow.append(lowChip, midChip, highChip);

  const rampBar = document.createElement("div");
  rampBar.style.height = "16px";
  rampBar.style.borderRadius = "var(--app-radius)";
  rampBar.style.border = "1px solid var(--app-border)";
  rampBar.style.margin = "8px 0 2px";

  const note = document.createElement("p");
  note.style.color = "var(--app-text-muted)";
  note.style.fontSize = "0.85rem";
  note.style.margin = "0";

  function applyRamp(key) {
    const ramp = ramps[key];
    const [low, middle, high] = ramp.stops;
    layer.renderer = {
      type: "simple",
      symbol: {
        type: "simple-marker",
        style: "triangle",
        color: low,
        size: 9,
        outline: { color: "#ffffff", width: 0.75 }
      },
      visualVariables: [
        {
          type: "size",
          field: app.config.heightField,
          legendOptions: { title: "Height (m)" },
          stops: [
            { value: app.config.minHeight, size: 7, label: `${app.config.minHeight} m` },
            { value: app.config.maxHeight, size: 30, label: `${Math.round(app.config.maxHeight)} m` }
          ]
        },
        {
          type: "color",
          field: app.config.prominenceField,
          legendOptions: { title: "Prominence (m)" },
          stops: [
            { value: app.config.minProminence, color: low, label: "Low" },
            { value: (app.config.minProminence + app.config.maxProminence) / 2, color: middle },
            { value: app.config.maxProminence, color: high, label: "High" }
          ]
        }
      ]
    };
    lowChip.textContent = `Low · ${low}`;
    midChip.textContent = `Middle · ${middle}`;
    highChip.textContent = `High · ${high}`;
    lowChip.style.setProperty("--calcite-chip-background-color", low);
    midChip.style.setProperty("--calcite-chip-background-color", middle);
    highChip.style.setProperty("--calcite-chip-background-color", high);
    rampBar.style.background = `linear-gradient(90deg, ${low}, ${middle}, ${high})`;
    note.textContent = `${ramp.description}. Prominence range: 0–912 m.`;
  }

  const onChange = (event) => applyRamp(event.target.value);
  select.addEventListener("calciteSelectChange", onChange);
  app.onCleanup(() => select.removeEventListener("calciteSelectChange", onChange));
  app.onCleanup(() => root.replaceChildren());

  panel.append(selectLabel, samplesTitle, sampleRow, rampBar, note);
  root.replaceChildren(panel);
  applyRamp("blueRed");
}
