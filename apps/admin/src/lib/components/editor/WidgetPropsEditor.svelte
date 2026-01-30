<script lang="ts">
  /**
   * WidgetPropsEditor - Dynamic property editor for widgets
   * Renders form fields based on WidgetPropSchema
   */
  import { createEventDispatcher } from "svelte";
  import {
    ChevronDown,
    ChevronUp,
    Plus,
    Trash2,
    Image as ImageIcon,
  } from "lucide-svelte";

  // Types from @ziro/types
  interface WidgetPropField {
    type:
      | "string"
      | "number"
      | "boolean"
      | "array"
      | "object"
      | "color"
      | "image"
      | "icon"
      | "select"
      | "richtext";
    title?: string;
    description?: string;
    default?: any;
    options?: { label: string; value: any }[];
    items?: WidgetPropField;
    properties?: Record<string, WidgetPropField>;
  }

  interface WidgetPropSchema {
    type: "object";
    properties: Record<string, WidgetPropField>;
    required?: string[];
  }

  export let schema: WidgetPropSchema;
  export let values: Record<string, any> = {};
  export let compact = false;

  const dispatch = createEventDispatcher();

  // Common icons for icon picker
  const COMMON_ICONS = [
    "Star",
    "Zap",
    "Shield",
    "Heart",
    "CheckCircle",
    "ArrowRight",
    "Mail",
    "Phone",
    "MapPin",
    "Clock",
    "Users",
    "Award",
    "Briefcase",
    "Calendar",
    "Camera",
    "Coffee",
    "Globe",
    "Home",
    "Layers",
    "Link",
    "Lock",
    "MessageCircle",
    "Music",
    "Package",
    "Play",
    "Search",
    "Settings",
    "ShoppingCart",
    "Smile",
    "Sun",
    "Target",
    "Thumbs Up",
    "TrendingUp",
    "Truck",
    "Wifi",
  ];

  function updateValue(key: string, value: any) {
    values = { ...values, [key]: value };
    dispatch("change", values);
  }

  function updateArrayItem(key: string, index: number, value: any) {
    const arr = [...(values[key] || [])];
    arr[index] = value;
    updateValue(key, arr);
  }

  function addArrayItem(key: string, itemSchema: WidgetPropField) {
    const arr = [...(values[key] || [])];
    // Create default item based on schema
    let defaultItem: any = "";
    if (itemSchema.type === "object" && itemSchema.properties) {
      defaultItem = {};
      for (const [propKey, propSchema] of Object.entries(
        itemSchema.properties
      )) {
        defaultItem[propKey] = propSchema.default ?? "";
      }
    }
    arr.push(defaultItem);
    updateValue(key, arr);
  }

  function removeArrayItem(key: string, index: number) {
    const arr = [...(values[key] || [])];
    arr.splice(index, 1);
    updateValue(key, arr);
  }

  function moveArrayItem(key: string, index: number, direction: -1 | 1) {
    const arr = [...(values[key] || [])];
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= arr.length) return;
    [arr[index], arr[newIndex]] = [arr[newIndex], arr[index]];
    updateValue(key, arr);
  }
</script>

<div class="widget-props-editor space-y-4" class:compact>
  {#each Object.entries(schema.properties) as [key, field]}
    <div class="field-group">
      {#if field.title && !compact}
        <label
          class="block text-sm font-medium text-gray-700 mb-1"
          for={`field-${key}`}
        >
          {field.title}
        </label>
      {/if}

      {#if field.description && !compact}
        <p class="text-xs text-gray-500 mb-2">{field.description}</p>
      {/if}

      <!-- String Input -->
      {#if field.type === "string"}
        <input
          id={`field-${key}`}
          type="text"
          value={values[key] ?? field.default ?? ""}
          on:input={(e) => updateValue(key, e.currentTarget.value)}
          placeholder={field.title || key}
          class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
        />

        <!-- Number Input -->
      {:else if field.type === "number"}
        <input
          id={`field-${key}`}
          type="number"
          value={values[key] ?? field.default ?? 0}
          on:input={(e) => updateValue(key, Number(e.currentTarget.value))}
          class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
        />

        <!-- Boolean Toggle -->
      {:else if field.type === "boolean"}
        <label class="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={values[key] ?? field.default ?? false}
            on:change={(e) => updateValue(key, e.currentTarget.checked)}
            class="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
          />
          <span class="text-sm text-gray-700">{field.title || key}</span>
        </label>

        <!-- Select Dropdown -->
      {:else if field.type === "select" && field.options}
        <select
          id={`field-${key}`}
          value={values[key] ?? field.default ?? ""}
          on:change={(e) => updateValue(key, e.currentTarget.value)}
          class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm bg-white"
        >
          {#each field.options as option}
            <option value={option.value}>{option.label}</option>
          {/each}
        </select>

        <!-- Color Picker -->
      {:else if field.type === "color"}
        <div class="flex items-center gap-2">
          <input
            type="color"
            value={values[key] ?? field.default ?? "#000000"}
            on:input={(e) => updateValue(key, e.currentTarget.value)}
            class="w-10 h-10 rounded border border-gray-200 cursor-pointer"
          />
          <input
            type="text"
            value={values[key] ?? field.default ?? "#000000"}
            on:input={(e) => updateValue(key, e.currentTarget.value)}
            class="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono"
            placeholder="#000000"
          />
        </div>

        <!-- Image Upload/URL -->
      {:else if field.type === "image"}
        <div
          class="border-2 border-dashed border-gray-200 rounded-lg p-4 text-center hover:border-purple-300 transition-colors"
        >
          {#if values[key]}
            <div class="relative inline-block">
              <img
                src={values[key]}
                alt="Preview"
                class="max-h-32 rounded shadow-sm"
              />
              <button
                on:click={() => updateValue(key, "")}
                class="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
              >
                <Trash2 size={12} />
              </button>
            </div>
          {:else}
            <ImageIcon size={24} class="mx-auto text-gray-400 mb-2" />
            <input
              type="text"
              placeholder="Paste image URL"
              on:input={(e) => updateValue(key, e.currentTarget.value)}
              class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-center"
            />
          {/if}
        </div>

        <!-- Icon Picker -->
      {:else if field.type === "icon"}
        <div class="relative">
          <select
            id={`field-${key}`}
            value={values[key] ?? field.default ?? ""}
            on:change={(e) => updateValue(key, e.currentTarget.value)}
            class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm bg-white"
          >
            <option value="">No icon</option>
            {#each COMMON_ICONS as icon}
              <option value={icon}>{icon}</option>
            {/each}
          </select>
        </div>

        <!-- Rich Text (simplified) -->
      {:else if field.type === "richtext"}
        <textarea
          id={`field-${key}`}
          value={values[key] ?? field.default ?? ""}
          on:input={(e) => updateValue(key, e.currentTarget.value)}
          rows="4"
          class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm resize-y"
          placeholder="Enter HTML content..."
        ></textarea>

        <!-- Array Editor -->
      {:else if field.type === "array" && field.items}
        <div class="border border-gray-200 rounded-lg overflow-hidden">
          <div class="bg-gray-50 px-3 py-2 flex justify-between items-center">
            <span class="text-sm font-medium text-gray-700"
              >{field.title || key}</span
            >
            <button
              on:click={() => addArrayItem(key, field.items)}
              class="text-purple-600 hover:text-purple-700 p-1"
            >
              <Plus size={16} />
            </button>
          </div>

          <div class="divide-y divide-gray-100">
            {#each values[key] || [] as item, index}
              <div class="p-3 bg-white group">
                <div class="flex items-start gap-2">
                  <div class="flex flex-col gap-1">
                    <button
                      on:click={() => moveArrayItem(key, index, -1)}
                      disabled={index === 0}
                      class="text-gray-400 hover:text-gray-600 disabled:opacity-30"
                    >
                      <ChevronUp size={14} />
                    </button>
                    <button
                      on:click={() => moveArrayItem(key, index, 1)}
                      disabled={index === (values[key]?.length || 0) - 1}
                      class="text-gray-400 hover:text-gray-600 disabled:opacity-30"
                    >
                      <ChevronDown size={14} />
                    </button>
                  </div>

                  <div class="flex-1">
                    {#if field.items.type === "object" && field.items.properties}
                      <div class="space-y-2">
                        {#each Object.entries(field.items.properties) as [propKey, propField]}
                          <div class="flex items-center gap-2">
                            <span class="text-xs text-gray-500 w-16 shrink-0"
                              >{propField.title || propKey}</span
                            >
                            {#if propField.type === "string"}
                              <input
                                type="text"
                                value={item[propKey] ?? ""}
                                on:input={(e) =>
                                  updateArrayItem(key, index, {
                                    ...item,
                                    [propKey]: e.currentTarget.value,
                                  })}
                                class="flex-1 px-2 py-1 border border-gray-200 rounded text-sm"
                                placeholder={propField.title || propKey}
                              />
                            {:else if propField.type === "icon"}
                              <select
                                value={item[propKey] ?? ""}
                                on:change={(e) =>
                                  updateArrayItem(key, index, {
                                    ...item,
                                    [propKey]: e.currentTarget.value,
                                  })}
                                class="flex-1 px-2 py-1 border border-gray-200 rounded text-sm bg-white"
                              >
                                <option value="">No icon</option>
                                {#each COMMON_ICONS as icon}
                                  <option value={icon}>{icon}</option>
                                {/each}
                              </select>
                            {:else if propField.type === "image"}
                              <input
                                type="text"
                                value={item[propKey] ?? ""}
                                on:input={(e) =>
                                  updateArrayItem(key, index, {
                                    ...item,
                                    [propKey]: e.currentTarget.value,
                                  })}
                                class="flex-1 px-2 py-1 border border-gray-200 rounded text-sm"
                                placeholder="Image URL"
                              />
                            {/if}
                          </div>
                        {/each}
                      </div>
                    {:else}
                      <input
                        type="text"
                        value={item}
                        on:input={(e) =>
                          updateArrayItem(key, index, e.currentTarget.value)}
                        class="w-full px-2 py-1 border border-gray-200 rounded text-sm"
                      />
                    {/if}
                  </div>

                  <button
                    on:click={() => removeArrayItem(key, index)}
                    class="text-gray-400 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            {/each}

            {#if !values[key]?.length}
              <div class="p-4 text-center text-gray-400 text-sm">
                No items. Click + to add one.
              </div>
            {/if}
          </div>
        </div>
      {/if}
    </div>
  {/each}
</div>

<style>
  .compact .field-group {
    margin-bottom: 0.5rem;
  }

  .compact input,
  .compact select,
  .compact textarea {
    padding: 0.375rem 0.5rem;
    font-size: 0.8125rem;
  }
</style>
