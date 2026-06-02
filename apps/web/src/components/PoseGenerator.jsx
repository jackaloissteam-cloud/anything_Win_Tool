"use client";

import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Sparkles,
  Save,
  History as HistoryIcon,
  Settings2,
  Image as ImageIcon,
  Loader2,
  ChevronDown,
  ChevronUp,
  Trash2,
  RotateCcw,
} from "lucide-react";

const INITIAL_CRITERIA = {
  age: 25,
  ethnicity: "diverse",
  artStyle: "photorealistic",
  height: 170,
  weight: 70,
  // Stature and Build
  stature: "normal",
  bellyType: "normal belly",
  bodyTypeTags: [],
  // Other fields
  negativePrompt: "blurry, distorted, low quality, bad anatomy",
  aspectRatio: "1:1",
  cameraLens: "50mm f/1.8",
  clothing: "casual wear",
  situationPose: "standing naturally",
  situationFiguration: "single person",
  situationBehavior: "looking at camera",
  situationPosing: "subtle smile",
  cameraAngle: "eye level",
  lighting: "natural daylight",
  environment: "urban street",
  composition: "waist-up shot",
};

// Stature and Build Options
const STATURE_OPTIONS = [
  "mature",
  "skinny",
  "thin",
  "normal",
  "chubby",
  "oversized",
];
const BELLY_TYPES = ["normal belly", "big belly", "flat belly"];
const BODY_TYPE_TAGS = [
  "petite",
  "curvy",
  "BBW",
  "thick thighs",
  "athletic",
  "muscular",
  "slim",
  "voluptuous",
  "buxom",
  "fullsized",
];

export default function PoseGenerator() {
  const queryClient = useQueryClient();
  const [criteria, setCriteria] = useState(INITIAL_CRITERIA);
  const [presetName, setPresetName] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);

  // New state for advanced parameters
  const [seed, setSeed] = useState("");
  const [temperature, setTemperature] = useState(0.7);
  const [model, setModel] = useState("stable-diffusion-v3");
  const [lastUsedSeed, setLastUsedSeed] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  // Queries
  const { data: presets = [] } = useQuery({
    queryKey: ["presets"],
    queryFn: async () => {
      const res = await fetch("/api/presets/list");
      if (!res.ok) return [];
      return res.json();
    },
  });

  const { data: history = [] } = useQuery({
    queryKey: ["history"],
    queryFn: async () => {
      const res = await fetch("/api/generations/list");
      if (!res.ok) return [];
      return res.json();
    },
  });

  // Mutations
  const generateMutation = useMutation({
    mutationFn: async (currentCriteria) => {
      setErrorMsg(null);
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          criteria: currentCriteria,
          seed: seed ? parseInt(seed) : undefined,
          temperature,
          model,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Generation failed");
      }
      const result = await res.json();
      if (result.seed) setLastUsedSeed(result.seed);

      await fetch("/api/generations/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageUrl: result.imageUrl,
          criteria: currentCriteria,
          prompt: result.prompt,
          seed: result.seed,
          model: result.model,
        }),
      }).catch(() => {});

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["history"] });
    },
    onError: (err) => {
      setErrorMsg(err.message || "Something went wrong. Try again.");
    },
  });

  const savePresetMutation = useMutation({
    mutationFn: async (name) => {
      const res = await fetch("/api/presets/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, criteria }),
      });
      if (!res.ok) throw new Error("Failed to save preset");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["presets"] });
      setPresetName("");
    },
  });

  const clearHistoryMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/generations/clear", { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to clear history");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["history"] });
      generateMutation.reset();
    },
  });

  const handleResetFields = () => {
    setCriteria(INITIAL_CRITERIA);
    setSeed("");
    setTemperature(0.7);
    setModel("stable-diffusion-v3");
    setErrorMsg(null);
    generateMutation.reset();
  };

  const handleInputChange = (field, value) => {
    setCriteria((prev) => ({ ...prev, [field]: value }));
  };

  const toggleBodyTypeTag = (tag) => {
    setCriteria((prev) => ({
      ...prev,
      bodyTypeTags: prev.bodyTypeTags.includes(tag)
        ? prev.bodyTypeTags.filter((t) => t !== tag)
        : [...prev.bodyTypeTags, tag],
    }));
  };

  const applyPreset = (preset) => {
    setCriteria(preset.criteria);
  };

  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start"
      style={{ fontFamily: "Inter, sans-serif" }}
    >
      {/* Left Sidebar: Form */}
      <div className="lg:col-span-5 space-y-8">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight text-black dark:text-white">
            Criteria
          </h2>
          <div className="flex items-center gap-3">
            <button
              onClick={handleResetFields}
              className="flex items-center gap-1.5 text-sm font-medium text-gray-400 hover:text-red-500 transition-colors"
              title="Reset all fields to defaults"
            >
              <RotateCcw size={15} />
              Reset
            </button>
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-black dark:hover:text-white transition-colors"
            >
              <Settings2 size={16} />
              {showAdvanced ? "Basic" : "Advanced"}
            </button>
          </div>
        </div>

        <div className="space-y-6">
          {/* Presets Selection */}
          {presets.length > 0 && (
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Quick Presets
              </label>
              <div className="flex flex-wrap gap-2">
                {presets.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => applyPreset(p)}
                    className="px-3 py-1.5 text-xs font-medium rounded-full bg-gray-100 dark:bg-[#1E1E1E] hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all"
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Art Style"
              value={criteria.artStyle}
              onChange={(v) => handleInputChange("artStyle", v)}
            />
            <FormField
              label="Ethnicity"
              value={criteria.ethnicity}
              onChange={(v) => handleInputChange("ethnicity", v)}
            />
            <FormField
              label="Age"
              type="number"
              value={criteria.age}
              onChange={(v) => handleInputChange("age", parseInt(v))}
            />
            <FormField
              label="Stature"
              options={STATURE_OPTIONS}
              value={criteria.stature}
              onChange={(v) => handleInputChange("stature", v)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Belly Type"
              options={BELLY_TYPES}
              value={criteria.bellyType}
              onChange={(v) => handleInputChange("bellyType", v)}
            />
            <FormField
              label="Aspect Ratio"
              options={["1:1", "16:9", "9:16", "3:2", "2:3"]}
              value={criteria.aspectRatio}
              onChange={(v) => handleInputChange("aspectRatio", v)}
            />
          </div>

          {/* Body Type Tags - Multi-select */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-400 ml-1">
              Body Type Tags
            </label>
            <div className="flex flex-wrap gap-2">
              {BODY_TYPE_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleBodyTypeTag(tag)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-full transition-all ${
                    criteria.bodyTypeTags.includes(tag)
                      ? "bg-black dark:bg-white text-white dark:text-black"
                      : "bg-gray-100 dark:bg-[#1E1E1E] text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <FormField
            label="Environment"
            value={criteria.environment}
            onChange={(v) => handleInputChange("environment", v)}
          />

          {showAdvanced && (
            <div className="space-y-4 pt-4 border-t border-gray-100 dark:border-gray-800 animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  label="Height (cm)"
                  type="number"
                  value={criteria.height}
                  onChange={(v) => handleInputChange("height", parseFloat(v))}
                />
                <FormField
                  label="Weight (kg)"
                  type="number"
                  value={criteria.weight}
                  onChange={(v) => handleInputChange("weight", parseFloat(v))}
                />
                <FormField
                  label="Camera Lens"
                  value={criteria.cameraLens}
                  onChange={(v) => handleInputChange("cameraLens", v)}
                />
                <FormField
                  label="Camera Angle"
                  value={criteria.cameraAngle}
                  onChange={(v) => handleInputChange("cameraAngle", v)}
                />
              </div>
              <FormField
                label="Clothing"
                value={criteria.clothing}
                onChange={(v) => handleInputChange("clothing", v)}
              />
              <FormField
                label="Pose Description"
                value={criteria.situationPose}
                onChange={(v) => handleInputChange("situationPose", v)}
              />
              <FormField
                label="Negative Prompt"
                isTextArea
                value={criteria.negativePrompt}
                onChange={(v) => handleInputChange("negativePrompt", v)}
              />

              {/* New Advanced AI Parameters */}
              <div className="pt-4 border-t border-gray-100 dark:border-gray-800 space-y-4">
                <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                  Generation Parameters
                </p>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-400 ml-1">
                    Seed (for reproducibility)
                  </label>
                  <input
                    type="number"
                    value={seed}
                    onChange={(e) => setSeed(e.target.value)}
                    placeholder="Random"
                    className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-[#1E1E1E] border border-transparent focus:border-black dark:focus:border-white transition-all outline-none text-sm mt-1.5"
                  />
                  {lastUsedSeed && (
                    <p className="text-xs text-gray-400 mt-1 ml-1">
                      Last used: {lastUsedSeed}
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-400 ml-1">
                    Temperature: {temperature.toFixed(1)}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={temperature}
                    onChange={(e) => setTemperature(parseFloat(e.target.value))}
                    className="w-full mt-2"
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>Precise</span>
                    <span>Creative</span>
                  </div>
                </div>

                <FormField
                  label="Model"
                  options={["stable-diffusion-v3", "stable-diffusion-v3-turbo"]}
                  value={model}
                  onChange={setModel}
                />
              </div>
            </div>
          )}
        </div>

        <div className="pt-8 space-y-4">
          <button
            disabled={generateMutation.isPending}
            onClick={() => generateMutation.mutate(criteria)}
            className="w-full py-4 bg-black dark:bg-white text-white dark:text-black font-bold rounded-2xl flex items-center justify-center gap-3 hover:opacity-90 transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer"
          >
            {generateMutation.isPending ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <Sparkles size={20} />
            )}
            {generateMutation.isPending ? "Generating..." : "Generate Pose"}
          </button>

          {errorMsg && (
            <p className="text-sm text-red-500 text-center">{errorMsg}</p>
          )}

          <div className="flex gap-2">
            <input
              placeholder="Preset Name"
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              className="flex-1 px-4 py-3 rounded-xl bg-gray-50 dark:bg-[#1E1E1E] border border-transparent focus:border-black dark:focus:border-white transition-all outline-none text-sm"
            />
            <button
              disabled={!presetName || savePresetMutation.isPending}
              onClick={() => savePresetMutation.mutate(presetName)}
              className="px-6 py-3 bg-gray-100 dark:bg-[#1E1E1E] text-black dark:text-white font-semibold rounded-xl flex items-center gap-2 hover:bg-gray-200 dark:hover:bg-gray-800 transition-all disabled:opacity-50"
            >
              <Save size={18} />
              Save
            </button>
          </div>
        </div>
      </div>

      {/* Right Content: Preview & History */}
      <div className="lg:col-span-7 space-y-12">
        {/* Preview Area */}
        <div className="relative aspect-square rounded-[32px] overflow-hidden bg-gray-50 dark:bg-[#1E1E1E] border border-gray-100 dark:border-gray-800 group">
          {generateMutation.data ? (
            <img
              src={generateMutation.data.imageUrl}
              alt="Generated Pose"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-300 dark:text-gray-700">
              <ImageIcon size={64} className="mb-4 opacity-20" />
              <p className="text-sm font-medium opacity-50">
                Generate an image to see it here
              </p>
            </div>
          )}

          {generateMutation.isPending && (
            <div className="absolute inset-0 bg-white/60 dark:bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center gap-4">
              <Loader2
                size={48}
                className="animate-spin text-black dark:text-white"
              />
              <p className="text-lg font-bold text-black dark:text-white">
                Crafting your pose...
              </p>
            </div>
          )}
        </div>

        {/* History Grid */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <HistoryIcon size={20} className="text-gray-400" />
              <h3 className="text-xl font-bold text-black dark:text-white tracking-tight">
                Recent History
              </h3>
            </div>
            {history.length > 0 && (
              <button
                onClick={() => {
                  if (
                    window.confirm("Clear all history? This cannot be undone.")
                  ) {
                    clearHistoryMutation.mutate();
                  }
                }}
                disabled={clearHistoryMutation.isPending}
                className="flex items-center gap-1.5 text-sm font-medium text-gray-400 hover:text-red-500 transition-colors disabled:opacity-40"
              >
                <Trash2 size={15} />
                {clearHistoryMutation.isPending ? "Clearing..." : "Clear All"}
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {history.map((item) => (
              <div
                key={item.id}
                className="aspect-square rounded-2xl overflow-hidden bg-gray-100 dark:bg-[#1E1E1E] group relative cursor-pointer hover:ring-2 ring-black dark:ring-white transition-all"
                onClick={() => {
                  setCriteria(item.criteria);
                  generateMutation.reset();
                }}
              >
                <img
                  src={item.image_url}
                  alt="History item"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    Load
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function FormField({
  label,
  value,
  onChange,
  type = "text",
  options,
  isTextArea,
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-bold uppercase tracking-wider text-gray-400 ml-1">
        {label}
      </label>
      {options ? (
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-[#1E1E1E] border border-transparent focus:border-black dark:focus:border-white transition-all outline-none text-sm appearance-none cursor-pointer"
        >
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      ) : isTextArea ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={3}
          className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-[#1E1E1E] border border-transparent focus:border-black dark:focus:border-white transition-all outline-none text-sm resize-none"
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-[#1E1E1E] border border-transparent focus:border-black dark:focus:border-white transition-all outline-none text-sm"
        />
      )}
    </div>
  );
}
