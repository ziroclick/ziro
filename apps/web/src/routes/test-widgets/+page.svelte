<script lang="ts">
    import { renderBlock } from "$lib/blocks";

    // Mock Data mimicking a Page.content array
    const blocks = [
        {
            type: "ziro:hero",
            props: {
                title: "Widget System Active",
                subtitle:
                    "This page is rendered dynamically using the new Widget Library.",
                style: "gradient",
                cta: { text: "Get Started", href: "#", variant: "secondary" },
            },
        },
        {
            type: "ziro:features",
            props: {
                title: "Core Components",
                subtitle: "We have implemented the following widgets:",
                columns: 3,
                style: "cards",
                items: [
                    {
                        icon: "LayoutTemplate",
                        title: "Hero Section",
                        desc: "Versatile headers.",
                    },
                    {
                        icon: "Grid",
                        title: "Feature Grid",
                        desc: "Highlighting key services.",
                    },
                    {
                        icon: "Image",
                        title: "Gallery",
                        desc: "Visual showcases.",
                    },
                ],
            },
        },
        {
            type: "ziro:gallery",
            props: {
                columns: 3,
                images: [
                    {
                        src: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60",
                        alt: "Coding",
                    },
                    {
                        src: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60",
                        alt: "Team",
                    },
                    {
                        src: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60",
                        alt: "Design",
                    },
                ],
            },
        },
        {
            type: "ziro:contact-form",
            props: {
                title: "Get in Touch",
                subtitle: "We would love to hear from you.",
                email: "demo@ziro.app",
                showMap: true,
            },
        },
        {
            type: "ziro:cta",
            props: {
                title: "Ready to Build?",
                buttonText: "Start Now",
                buttonHref: "#",
                background: "dark",
            },
        },
    ];
</script>

<div class="bg-gray-50 min-h-screen">
    {#each blocks as block}
        <!-- Dynamically render component based on type -->
        <svelte:component this={renderBlock(block.type)} {...block.props} />
    {/each}
</div>
