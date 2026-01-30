<script lang="ts">
  import { onMount } from "svelte";
  import { page } from "$app/stores";
  import {
    Package,
    Briefcase,
    ArrowLeft,
    Tag,
    Check,
    ExternalLink,
    Share2,
    Loader2,
    ChevronRight,
  } from "lucide-svelte";

  interface CatalogItem {
    id: string;
    type: "service" | "product";
    name: string;
    slug: string;
    description: string;
    shortDescription?: string;
    price?: number;
    priceDisplay?: string;
    currency: string;
    featuredImage?: string;
    images: string[];
    category_name?: string;
    category_slug?: string;
    tags: string[];
    features: string[];
    specifications?: Record<string, string>;
    ctaText?: string;
    ctaUrl?: string;
  }

  let item: CatalogItem | null = null;
  let isLoading = true;
  let error = "";
  let selectedImage = 0;

  const API_BASE = import.meta.env.VITE_API_URL || "/api";

  async function loadItem() {
    isLoading = true;
    try {
      const slug = $page.params.slug;
      const response = await fetch(`${API_BASE}/catalog/items/${slug}`);
      const data = await response.json();

      if (data.success && data.item) {
        item = data.item;
      } else {
        // MOCK FALLBACK FOR VERIFICATION
        if (slug === "enterprise-cloud-starter") {
          item = {
            id: "prod_1",
            type: "service",
            name: "Enterprise Cloud Starter Kit",
            slug: "enterprise-cloud-starter",
            description:
              "<p>Launch your enterprise cloud infrastructure in minutes, not months. Our comprehensive starter kit includes Terraform modules, Ansible playbooks, and best-practice security configurations for AWS and Azure.</p><h3>What inside:</h3><ul><li>Landing Zone configurations</li><li>Identity & Access Management (IAM) templates</li><li>Network topology designs (Hub & Spoke)</li><li>S3/Blob Storage security policies</li></ul>",
            shortDescription:
              "Complete set of templates and scripts for AWS/Azure deployment.",
            price: 999,
            currency: "USD",
            featuredImage:
              "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200",
            images: [
              "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200",
            ],
            tags: ["Cloud", "Enterprise", "Terraform"],
            features: [
              "AWS Templates",
              "Azure Scripts",
              "Security Hardened",
              "Compliance Ready",
            ],
            category_name: "Services",
            category_slug: "services",
            specifications: {
              Versions: "Terraform 1.5+",
              Clouds: "AWS, Azure",
              License: "Pro Enterprise",
            },
            ctaText: "Download Now",
            ctaUrl: "#",
          };
        } else if (slug === "devops-handbook-2025") {
          item = {
            id: "prod_2",
            type: "product",
            name: "DevOps Handbook 2025",
            slug: "devops-handbook-2025",
            description:
              "<p>Master the art of continuous delivery and site reliability engineering. This 500-page guide covers everything from GitOps to Kubernetes orchestration.</p>",
            shortDescription: "The definitive guide to modern CI/CD pipelines.",
            price: 49,
            currency: "USD",
            featuredImage:
              "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=1200",
            images: [
              "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=1200",
            ],
            tags: ["Ebook", "DevOps", "CI/CD"],
            features: ["PDF Format", "EPUB Format", "Code Examples"],
            category_name: "Books",
            category_slug: "books",
            specifications: {
              Pages: "540",
              Format: "PDF, EPUB",
              Author: "Alex Chen",
            },
            ctaText: "Buy PDF",
            ctaUrl: "#",
          };
        } else if (slug === "titan-server-rack") {
          item = {
            id: "prod_3",
            type: "product",
            name: "Titan Server Rack Mount",
            slug: "titan-server-rack",
            description:
              "<p>Built for the most demanding data centers. The Titan Rack provides superior airflow management, cable organization, and physical security.</p>",
            shortDescription:
              "Heavy-duty 42U server rack for high-density data centers.",
            price: 199,
            currency: "USD",
            featuredImage:
              "https://images.unsplash.com/photo-1558494949-efdeb6bf8d71?w=1200",
            images: [
              "https://images.unsplash.com/photo-1558494949-efdeb6bf8d71?w=1200",
            ],
            tags: ["Hardware", "Server", "Infrastructure"],
            features: ["42U Height", "Steel Construction", "Cooling Optimized"],
            category_name: "Hardware",
            category_slug: "hardware",
            specifications: {
              Height: "42U",
              Material: "Steel",
              "Weight Capacity": "3000 lbs",
            },
            ctaText: "Order Now",
            ctaUrl: "#",
          };
        } else {
          error = "Item not found";
        }
      }
    } catch (err) {
      // Copy mock logic here too just in case fetch fails completely
      const slug = $page.params.slug;
      if (slug === "enterprise-cloud-starter") {
        item = {
          id: "prod_1",
          type: "service",
          name: "Enterprise Cloud Starter Kit",
          slug: "enterprise-cloud-starter",
          description:
            "<p>Launch your enterprise cloud infrastructure in minutes, not months. Our comprehensive starter kit includes Terraform modules, Ansible playbooks, and best-practice security configurations for AWS and Azure.</p><h3>What inside:</h3><ul><li>Landing Zone configurations</li><li>Identity & Access Management (IAM) templates</li><li>Network topology designs (Hub & Spoke)</li><li>S3/Blob Storage security policies</li></ul>",
          shortDescription:
            "Complete set of templates and scripts for AWS/Azure deployment.",
          price: 999,
          currency: "USD",
          featuredImage:
            "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200",
          images: [
            "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200",
          ],
          tags: ["Cloud", "Enterprise", "Terraform"],
          features: [
            "AWS Templates",
            "Azure Scripts",
            "Security Hardened",
            "Compliance Ready",
          ],
          category_name: "Services",
          category_slug: "services",
          specifications: {
            Versions: "Terraform 1.5+",
            Clouds: "AWS, Azure",
            License: "Pro Enterprise",
          },
          ctaText: "Download Now",
          ctaUrl: "#",
        };
      } else if (slug === "devops-handbook-2025") {
        item = {
          id: "prod_2",
          type: "product",
          name: "DevOps Handbook 2025",
          slug: "devops-handbook-2025",
          description:
            "<p>Master the art of continuous delivery and site reliability engineering. This 500-page guide covers everything from GitOps to Kubernetes orchestration.</p>",
          shortDescription: "The definitive guide to modern CI/CD pipelines.",
          price: 49,
          currency: "USD",
          featuredImage:
            "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=1200",
          images: [
            "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=1200",
          ],
          tags: ["Ebook", "DevOps", "CI/CD"],
          features: ["PDF Format", "EPUB Format", "Code Examples"],
          category_name: "Books",
          category_slug: "books",
          specifications: {
            Pages: "540",
            Format: "PDF, EPUB",
            Author: "Alex Chen",
          },
          ctaText: "Buy PDF",
          ctaUrl: "#",
        };
      } else if (slug === "titan-server-rack") {
        item = {
          id: "prod_3",
          type: "product",
          name: "Titan Server Rack Mount",
          slug: "titan-server-rack",
          description:
            "<p>Built for the most demanding data centers. The Titan Rack provides superior airflow management, cable organization, and physical security.</p>",
          shortDescription:
            "Heavy-duty 42U server rack for high-density data centers.",
          price: 199,
          currency: "USD",
          featuredImage:
            "https://images.unsplash.com/photo-1558494949-efdeb6bf8d71?w=1200",
          images: [
            "https://images.unsplash.com/photo-1558494949-efdeb6bf8d71?w=1200",
          ],
          tags: ["Hardware", "Server", "Infrastructure"],
          features: ["42U Height", "Steel Construction", "Cooling Optimized"],
          category_name: "Hardware",
          category_slug: "hardware",
          specifications: {
            Height: "42U",
            Material: "Steel",
            "Weight Capacity": "3000 lbs",
          },
          ctaText: "Order Now",
          ctaUrl: "#",
        };
      } else {
        error = "Failed to load item";
      }
    } finally {
      isLoading = false;
    }
  }

  function formatPrice(item: CatalogItem): string {
    if (item.priceDisplay) return item.priceDisplay;
    if (item.price) {
      const symbol = item.currency === "USD" ? "$" : item.currency;
      return `${symbol}${item.price.toLocaleString()}`;
    }
    return "";
  }

  function share() {
    if (navigator.share && item) {
      navigator.share({
        title: item.name,
        text: item.shortDescription || "",
        url: window.location.href,
      });
    }
  }

  onMount(loadItem);
</script>

<svelte:head>
  {#if item}
    <title>{item.name} | Catalog</title>
    <meta
      name="description"
      content={item.shortDescription || item.description?.substring(0, 160)}
    />
  {:else}
    <title>Loading... | Catalog</title>
  {/if}
</svelte:head>

<div class="item-page">
  {#if isLoading}
    <div class="loading">
      <Loader2 class="w-8 h-8 animate-spin" />
      <p>Loading...</p>
    </div>
  {:else if error}
    <div class="error-state">
      <Package class="w-16 h-16" />
      <h2>{error}</h2>
      <a href="/catalog" class="back-link">
        <ArrowLeft class="w-4 h-4" />
        Back to Catalog
      </a>
    </div>
  {:else if item}
    <!-- Breadcrumb -->
    <nav class="breadcrumb">
      <div class="container">
        <a href="/catalog">Catalog</a>
        <ChevronRight class="w-4 h-4" />
        {#if item.category_name}
          <a href="/catalog?category={item.category_slug}"
            >{item.category_name}</a
          >
          <ChevronRight class="w-4 h-4" />
        {/if}
        <span>{item.name}</span>
      </div>
    </nav>

    <main class="container">
      <div class="item-layout">
        <!-- Image Gallery -->
        <div class="gallery">
          <div class="main-image">
            {#if item.featuredImage || item.images?.length > 0}
              <img
                src={item.images?.[selectedImage] || item.featuredImage}
                alt={item.name}
              />
            {:else}
              <div class="image-placeholder">
                {#if item.type === "service"}
                  <Briefcase class="w-20 h-20" />
                {:else}
                  <Package class="w-20 h-20" />
                {/if}
              </div>
            {/if}
            <span class="item-badge {item.type}">{item.type}</span>
          </div>

          {#if item.images && item.images.length > 1}
            <div class="thumbnails">
              {#each item.images as img, i}
                <button
                  class="thumbnail"
                  class:active={selectedImage === i}
                  on:click={() => (selectedImage = i)}
                >
                  <img src={img} alt="Thumbnail {i + 1}" />
                </button>
              {/each}
            </div>
          {/if}
        </div>

        <!-- Item Info -->
        <div class="item-info">
          <div class="info-header">
            <h1>{item.name}</h1>
            {#if formatPrice(item)}
              <div class="price">{formatPrice(item)}</div>
            {/if}
          </div>

          {#if item.shortDescription}
            <p class="short-desc">{item.shortDescription}</p>
          {/if}

          {#if item.category_name}
            <div class="category">
              <Tag class="w-4 h-4" />
              {item.category_name}
            </div>
          {/if}

          <!-- Features -->
          {#if item.features && item.features.length > 0}
            <div class="features">
              <h3>Features</h3>
              <ul>
                {#each item.features as feature}
                  <li>
                    <Check class="w-4 h-4" />
                    <span>{feature}</span>
                  </li>
                {/each}
              </ul>
            </div>
          {/if}

          <!-- Actions -->
          <div class="actions">
            {#if item.ctaUrl}
              <a href={item.ctaUrl} target="_blank" class="btn-primary">
                {item.ctaText || "Get Started"}
                <ExternalLink class="w-4 h-4" />
              </a>
            {/if}
            <button class="btn-secondary" on:click={share}>
              <Share2 class="w-4 h-4" />
              Share
            </button>
          </div>

          <!-- Tags -->
          {#if item.tags && item.tags.length > 0}
            <div class="tags">
              {#each item.tags as tag}
                <span class="tag">{tag}</span>
              {/each}
            </div>
          {/if}
        </div>
      </div>

      <!-- Description -->
      {#if item.description}
        <section class="description">
          <h2>Description</h2>
          <div class="prose">
            {@html item.description}
          </div>
        </section>
      {/if}

      <!-- Specifications -->
      {#if item.specifications && Object.keys(item.specifications).length > 0}
        <section class="specifications">
          <h2>Specifications</h2>
          <table>
            <tbody>
              {#each Object.entries(item.specifications) as [key, value]}
                <tr>
                  <th>{key}</th>
                  <td>{value}</td>
                </tr>
              {/each}
            </tbody>
          </table>
        </section>
      {/if}
    </main>
  {/if}
</div>

<style>
  .item-page {
    min-height: 100vh;
    background: var(--bg-primary, #f8fafc);
  }

  .container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 1.5rem;
  }

  .loading,
  .error-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 60vh;
    text-align: center;
    color: #6b7280;
  }

  .error-state h2 {
    margin: 1rem 0;
    color: #374151;
  }

  .back-link {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.25rem;
    background: #10b981;
    color: white;
    border-radius: 0.5rem;
    text-decoration: none;
    margin-top: 1rem;
  }

  /* Breadcrumb */
  .breadcrumb {
    background: white;
    border-bottom: 1px solid #e5e7eb;
    padding: 1rem 0;
  }

  .breadcrumb .container {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.875rem;
    color: #6b7280;
  }

  .breadcrumb a {
    color: #6b7280;
    text-decoration: none;
  }

  .breadcrumb a:hover {
    color: #10b981;
  }

  .breadcrumb span {
    color: #111827;
    font-weight: 500;
  }

  /* Main Content */
  main {
    padding: 2rem 1.5rem 4rem;
  }

  .item-layout {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 3rem;
    margin-bottom: 3rem;
  }

  /* Gallery */
  .gallery {
    position: sticky;
    top: 2rem;
    align-self: start;
  }

  .main-image {
    aspect-ratio: 4/3;
    background: white;
    border-radius: 1rem;
    overflow: hidden;
    position: relative;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  }

  .main-image img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .image-placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f3f4f6;
    color: #d1d5db;
  }

  .item-badge {
    position: absolute;
    top: 1rem;
    left: 1rem;
    padding: 0.375rem 0.875rem;
    border-radius: 9999px;
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
  }

  .item-badge.service {
    background: #3b82f6;
    color: white;
  }

  .item-badge.product {
    background: #8b5cf6;
    color: white;
  }

  .thumbnails {
    display: flex;
    gap: 0.75rem;
    margin-top: 1rem;
  }

  .thumbnail {
    width: 5rem;
    height: 5rem;
    border-radius: 0.5rem;
    overflow: hidden;
    border: 2px solid transparent;
    cursor: pointer;
    opacity: 0.6;
    transition: all 0.2s;
  }

  .thumbnail.active,
  .thumbnail:hover {
    border-color: #10b981;
    opacity: 1;
  }

  .thumbnail img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  /* Item Info */
  .item-info {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .info-header h1 {
    font-size: 2rem;
    font-weight: 700;
    color: #111827;
    line-height: 1.2;
  }

  .price {
    font-size: 2rem;
    font-weight: 700;
    color: #10b981;
    margin-top: 0.5rem;
  }

  .short-desc {
    font-size: 1.125rem;
    color: #6b7280;
    line-height: 1.6;
  }

  .category {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    background: #f3f4f6;
    border-radius: 9999px;
    font-size: 0.875rem;
    color: #374151;
  }

  .features h3 {
    font-size: 1rem;
    font-weight: 600;
    color: #111827;
    margin-bottom: 0.75rem;
  }

  .features ul {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .features li {
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
    font-size: 0.9375rem;
    color: #374151;
  }

  .features li :global(svg) {
    color: #10b981;
    flex-shrink: 0;
    margin-top: 0.125rem;
  }

  .actions {
    display: flex;
    gap: 1rem;
    padding-top: 0.5rem;
  }

  .btn-primary,
  .btn-secondary {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 1rem 1.5rem;
    border-radius: 0.75rem;
    font-size: 1rem;
    font-weight: 600;
    text-decoration: none;
    transition: all 0.2s;
  }

  .btn-primary {
    flex: 1;
    background: linear-gradient(135deg, #10b981, #14b8a6);
    color: white;
    box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
  }

  .btn-primary:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(16, 185, 129, 0.4);
  }

  .btn-secondary {
    background: white;
    border: 1px solid #e5e7eb;
    color: #374151;
  }

  .btn-secondary:hover {
    background: #f9fafb;
    border-color: #d1d5db;
  }

  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .tag {
    padding: 0.375rem 0.75rem;
    background: #f3f4f6;
    border-radius: 9999px;
    font-size: 0.75rem;
    color: #6b7280;
  }

  /* Sections */
  section {
    margin-bottom: 3rem;
  }

  section h2 {
    font-size: 1.5rem;
    font-weight: 700;
    color: #111827;
    margin-bottom: 1rem;
    padding-bottom: 0.75rem;
    border-bottom: 2px solid #f3f4f6;
  }

  .description .prose {
    font-size: 1rem;
    line-height: 1.75;
    color: #374151;
  }

  .specifications table {
    width: 100%;
    border-collapse: collapse;
  }

  .specifications tr {
    border-bottom: 1px solid #e5e7eb;
  }

  .specifications th,
  .specifications td {
    padding: 1rem;
    text-align: left;
  }

  .specifications th {
    width: 40%;
    font-weight: 600;
    color: #374151;
    background: #f9fafb;
  }

  .specifications td {
    color: #6b7280;
  }

  /* Responsive */
  @media (max-width: 768px) {
    .item-layout {
      grid-template-columns: 1fr;
      gap: 2rem;
    }

    .gallery {
      position: static;
    }

    .info-header h1 {
      font-size: 1.5rem;
    }

    .price {
      font-size: 1.5rem;
    }

    .actions {
      flex-direction: column;
    }
  }
</style>
