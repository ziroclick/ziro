<script lang="ts">
    import Hero from "$lib/components/widgets/Hero.svelte";
    import Features from "$lib/components/widgets/Features.svelte";
    import CTA from "$lib/components/widgets/CTA.svelte";
    import Gallery from "$lib/components/widgets/Gallery.svelte";
    import Stats from "$lib/components/widgets/Stats.svelte";
    import Content from "$lib/components/widgets/Content.svelte";
    import Testimonials from "$lib/components/widgets/Testimonials.svelte";
    import FAQ from "$lib/components/widgets/FAQ.svelte";
    import Team from "$lib/components/widgets/Team.svelte";
    import Pricing from "$lib/components/widgets/Pricing.svelte";
    import ContactForm from "$lib/components/widgets/ContactForm.svelte";
    import Form from "$lib/components/widgets/Form.svelte";
    import Map from "$lib/components/widgets/Map.svelte";
    import Video from "$lib/components/widgets/Video.svelte";
    import Countdown from "$lib/components/widgets/Countdown.svelte";
    import SplitContent from "$lib/components/widgets/SplitContent.svelte";
    import Html from "$lib/components/widgets/Html.svelte";

    export let block: {
        type: string;
        props?: any;
        content?: any[];
        data?: any;
    };

    function extractText(b: any): string {
        if (b.text) return b.text;
        if (b.content && Array.isArray(b.content)) {
            return b.content.map((n: any) => extractText(n)).join("");
        }
        return "";
    }
</script>

{#if block.type === "ziro:hero"}
    <Hero {...block.props} />
{:else if block.type === "ziro:features"}
    <Features {...block.props} />
{:else if block.type === "ziro:cta"}
    <CTA {...block.props} />
{:else if block.type === "ziro:gallery"}
    <Gallery {...block.props} />
{:else if block.type === "ziro:stats"}
    <Stats {...block.props} />
{:else if block.type === "ziro:content"}
    <Content {...block.props} />
{:else if block.type === "ziro:testimonials"}
    <Testimonials {...block.props} />
{:else if block.type === "ziro:faq"}
    <FAQ {...block.props} />
{:else if block.type === "ziro:team"}
    <Team {...block.props} />
{:else if block.type === "ziro:pricing"}
    <Pricing {...block.props} />
{:else if block.type === "ziro:contact-form"}
    <ContactForm {...block.props} />
{:else if block.type === "ziro:form"}
    <Form {...block.props} />
{:else if block.type === "ziro:map"}
    <Map {...block.props} />
{:else if block.type === "ziro:video"}
    <Video {...block.props} />
{:else if block.type === "ziro:countdown"}
    <Countdown {...block.props} />
{:else if block.type === "ziro:split_content"}
    <SplitContent {...block.props} />
{:else if block.type === "ziro:html"}
    <Html {...block.props} />
    <!-- Tiptap / Generic Content Blocks -->
{:else if block.type === "paragraph"}
    <Content content={`<p>${extractText(block)}</p>`} />
{:else if block.type === "heading"}
    <Content content={`<h3>${extractText(block)}</h3>`} />
{:else if block.type === "text"}
    <Content content={`<span>${extractText(block)}</span>`} />
{:else}
    <!-- Debug: Unknown widget type -->
    <div
        class="p-4 bg-red-50 text-red-500 border border-red-200 m-4 rounded hidden"
    >
        Unknown widget: {block.type}
    </div>
{/if}
