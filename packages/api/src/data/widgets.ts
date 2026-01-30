import type { WidgetDefinition } from '@ziro/types';

export const WIDGET_REGISTRY: WidgetDefinition[] = [
    {
        type: 'ziro:hero',
        name: 'Hero Section',
        description: 'Large header section with title, subtitle, and CTA.',
        category: 'layout',
        icon: 'LayoutTemplate',
        defaultProps: {
            title: 'Welcome to our site',
            subtitle: 'This is a great place to start.',
            style: 'simple',
            alignment: 'center'
        },
        schema: {
            type: 'object',
            properties: {
                title: { type: 'string', title: 'Title' },
                subtitle: { type: 'string', title: 'Subtitle' },
                style: {
                    type: 'select',
                    title: 'Style',
                    options: [
                        { label: 'Simple', value: 'simple' },
                        { label: 'Gradient', value: 'gradient' },
                        { label: 'Image Background', value: 'image' },
                        { label: 'Video Background', value: 'video' }
                    ],
                    default: 'simple'
                },
                image: { type: 'image', title: 'Background Image' },
                alignment: {
                    type: 'select',
                    title: 'Content Alignment',
                    options: [
                        { label: 'Left', value: 'left' },
                        { label: 'Center', value: 'center' },
                        { label: 'Right', value: 'right' }
                    ],
                    default: 'center'
                },
                slides: {
                    type: 'array',
                    title: 'Slides (Carousel Mode)',
                    items: {
                        type: 'object',
                        properties: {
                            image: { type: 'image', title: 'Image' },
                            title: { type: 'string', title: 'Title' },
                            subtitle: { type: 'string', title: 'Subtitle' },
                            ctaText: { type: 'string', title: 'CTA Text' },
                            ctaHref: { type: 'string', title: 'CTA Link' }
                        }
                    }
                }
            }
        }
    },
    {
        type: 'ziro:features',
        name: 'Features Grid',
        description: 'Grid of items highlighting key features or services.',
        category: 'content',
        icon: 'Grid',
        defaultProps: {
            items: [
                { title: 'Feature 1', desc: 'Description 1', icon: 'Star' },
                { title: 'Feature 2', desc: 'Description 2', icon: 'Zap' },
                { title: 'Feature 3', desc: 'Description 3', icon: 'Shield' }
            ],
            columns: 3,
            style: 'cards'
        },
        schema: {
            type: 'object',
            properties: {
                title: { type: 'string', title: 'Section Title' },
                columns: {
                    type: 'select',
                    options: [
                        { label: '2 Columns', value: 2 },
                        { label: '3 Columns', value: 3 },
                        { label: '4 Columns', value: 4 },
                        { label: '5 Columns', value: 5 },
                        { label: '6 Columns', value: 6 }
                    ],
                    default: 3
                },
                style: {
                    type: 'select',
                    options: [
                        { label: 'Cards', value: 'cards' },
                        { label: 'Icons', value: 'icons' },
                        { label: 'Minimal', value: 'minimal' }
                    ],
                    default: 'cards'
                },
                items: {
                    type: 'array',
                    title: 'Feature Items',
                    items: {
                        type: 'object',
                        properties: {
                            icon: { type: 'icon', title: 'Icon' },
                            title: { type: 'string', title: 'Title' },
                            desc: { type: 'string', title: 'Description' },
                            link: { type: 'string', title: 'Link (Optional)' }
                        }
                    }
                }
            }
        }
    },
    {
        type: 'ziro:cta',
        name: 'Call to Action',
        description: 'Prominent section to drive user action.',
        category: 'layout',
        icon: 'Megaphone',
        defaultProps: {
            title: 'Ready to get started?',
            buttonText: 'Sign Up Now',
            buttonHref: '/signup',
            background: 'brand'
        },
        schema: {
            type: 'object',
            properties: {
                title: { type: 'string', title: 'Headline' },
                description: { type: 'string', title: 'Description' },
                buttonText: { type: 'string', title: 'Button Text' },
                buttonHref: { type: 'string', title: 'Button Link' },
                background: {
                    type: 'select',
                    options: [
                        { label: 'Light', value: 'light' },
                        { label: 'Dark', value: 'dark' },
                        { label: 'Brand Color', value: 'brand' },
                        { label: 'Image', value: 'image' }
                    ],
                    default: 'brand'
                }
            }
        }
    },
    {
        type: 'ziro:gallery',
        name: 'Image Gallery',
        description: 'Display a collection of images.',
        category: 'media',
        icon: 'Image',
        defaultProps: {
            images: [],
            layout: 'grid',
            columns: 3
        },
        schema: {
            type: 'object',
            properties: {
                layout: {
                    type: 'select',
                    options: [
                        { label: 'Grid', value: 'grid' },
                        { label: 'Masonry', value: 'masonry' },
                        { label: 'Carousel', value: 'carousel' }
                    ],
                    default: 'grid'
                },
                columns: { type: 'number', title: 'Columns', default: 3 },
                images: {
                    type: 'array',
                    title: 'Images',
                    items: {
                        type: 'object',
                        properties: {
                            src: { type: 'image', title: 'Image' },
                            alt: { type: 'string', title: 'Alt Text' },
                            caption: { type: 'string', title: 'Caption' }
                        }
                    }
                }
            }
        }
    },
    {
        type: 'ziro:contact-form',
        name: 'Contact Form',
        description: 'A contact form integrated with the platform.',
        category: 'interactive',
        icon: 'Mail',
        defaultProps: {
            title: 'Contact Us',
            showMap: false
        },
        schema: {
            type: 'object',
            properties: {
                title: { type: 'string', title: 'Title' },
                subtitle: { type: 'string', title: 'Subtitle' },
                showMap: { type: 'boolean', title: 'Show Map', default: false },
                address: { type: 'string', title: 'Address (for Map)' },
                email: { type: 'string', title: 'Display Email' },
                phone: { type: 'string', title: 'Display Phone' }
            }
        }
    },
    {
        type: 'ziro:content',
        name: 'Rich Content',
        description: 'Freeform text and content block.',
        category: 'content',
        icon: 'FileText',
        defaultProps: {
            content: '<p>Start typing...</p>'
        },
        schema: {
            type: 'object',
            properties: {
                content: { type: 'richtext', title: 'Content' }
            }
        }
    },
    {
        type: 'ziro:faq',
        name: 'FAQ Accordion',
        description: 'Frequently asked questions with expandable answers.',
        category: 'content',
        icon: 'HelpCircle',
        defaultProps: {
            title: 'Frequently Asked Questions',
            items: [
                { question: 'What is your return policy?', answer: 'We offer a 30-day money-back guarantee.' },
                { question: 'How do I contact support?', answer: 'You can reach us via email or phone.' },
                { question: 'Do you offer international shipping?', answer: 'Yes, we ship worldwide.' }
            ]
        },
        schema: {
            type: 'object',
            properties: {
                title: { type: 'string', title: 'Section Title' },
                items: {
                    type: 'array',
                    title: 'FAQ Items',
                    items: {
                        type: 'object',
                        properties: {
                            question: { type: 'string', title: 'Question' },
                            answer: { type: 'string', title: 'Answer' }
                        }
                    }
                }
            }
        }
    },
    {
        type: 'ziro:testimonials',
        name: 'Testimonials',
        description: 'Customer reviews and testimonials.',
        category: 'content',
        icon: 'Quote',
        defaultProps: {
            title: 'What Our Customers Say',
            style: 'cards',
            items: [
                { quote: 'Amazing service! Highly recommend.', author: 'John Doe', role: 'CEO, TechCorp', rating: 5 },
                { quote: 'The best experience I\'ve had.', author: 'Jane Smith', role: 'Designer', rating: 5 }
            ]
        },
        schema: {
            type: 'object',
            properties: {
                title: { type: 'string', title: 'Section Title' },
                style: {
                    type: 'select',
                    title: 'Display Style',
                    options: [
                        { label: 'Cards', value: 'cards' },
                        { label: 'Minimal', value: 'minimal' },
                        { label: 'Slider', value: 'slider' }
                    ],
                    default: 'cards'
                },
                items: {
                    type: 'array',
                    title: 'Testimonials',
                    items: {
                        type: 'object',
                        properties: {
                            quote: { type: 'string', title: 'Quote' },
                            author: { type: 'string', title: 'Author Name' },
                            role: { type: 'string', title: 'Role/Company' },
                            avatar: { type: 'image', title: 'Avatar' }
                        }
                    }
                }
            }
        }
    },
    {
        type: 'ziro:stats',
        name: 'Statistics',
        description: 'Highlight key numbers and metrics.',
        category: 'content',
        icon: 'TrendingUp',
        defaultProps: {
            items: [
                { value: '10K+', label: 'Happy Customers' },
                { value: '99%', label: 'Satisfaction Rate' },
                { value: '24/7', label: 'Support Available' },
                { value: '50+', label: 'Countries Served' }
            ],
            columns: 4
        },
        schema: {
            type: 'object',
            properties: {
                columns: {
                    type: 'select',
                    title: 'Columns',
                    options: [
                        { label: '2 Columns', value: 2 },
                        { label: '3 Columns', value: 3 },
                        { label: '4 Columns', value: 4 },
                        { label: '5 Columns', value: 5 },
                        { label: '6 Columns', value: 6 }
                    ],
                    default: 4
                },
                items: {
                    type: 'array',
                    title: 'Statistics',
                    items: {
                        type: 'object',
                        properties: {
                            value: { type: 'string', title: 'Value/Number' },
                            label: { type: 'string', title: 'Label' },
                            icon: { type: 'icon', title: 'Icon (optional)' }
                        }
                    }
                }
            }
        }
    },
    {
        type: 'ziro:team',
        name: 'Team Members',
        description: 'Showcase your team or staff.',
        category: 'content',
        icon: 'Users',
        defaultProps: {
            title: 'Meet Our Team',
            columns: 3,
            items: [
                { name: 'John Doe', role: 'CEO', image: '', bio: '' },
                { name: 'Jane Smith', role: 'CTO', image: '', bio: '' },
                { name: 'Bob Johnson', role: 'Designer', image: '', bio: '' }
            ]
        },
        schema: {
            type: 'object',
            properties: {
                title: { type: 'string', title: 'Section Title' },
                columns: {
                    type: 'select',
                    title: 'Columns',
                    options: [
                        { label: '2 Columns', value: 2 },
                        { label: '3 Columns', value: 3 },
                        { label: '4 Columns', value: 4 },
                        { label: '5 Columns', value: 5 },
                        { label: '6 Columns', value: 6 }
                    ],
                    default: 3
                },
                items: {
                    type: 'array',
                    title: 'Team Members',
                    items: {
                        type: 'object',
                        properties: {
                            name: { type: 'string', title: 'Name' },
                            role: { type: 'string', title: 'Role/Title' },
                            image: { type: 'image', title: 'Photo' },
                            bio: { type: 'string', title: 'Short Bio' }
                        }
                    }
                }
            }
        }
    },
    {
        type: 'ziro:pricing',
        name: 'Pricing Table',
        description: 'Display pricing plans and options.',
        category: 'commerce',
        icon: 'CreditCard',
        defaultProps: {
            title: 'Choose Your Plan',
            subtitle: 'Simple, transparent pricing',
            items: [
                {
                    name: 'Basic',
                    price: '$9',
                    period: '/month',
                    features: ['Feature 1', 'Feature 2', 'Feature 3'],
                    cta: 'Get Started',
                    highlighted: false
                },
                {
                    name: 'Pro',
                    price: '$29',
                    period: '/month',
                    features: ['Everything in Basic', 'Feature 4', 'Feature 5', 'Priority Support'],
                    cta: 'Get Started',
                    highlighted: true
                },
                {
                    name: 'Enterprise',
                    price: '$99',
                    period: '/month',
                    features: ['Everything in Pro', 'Custom Features', 'Dedicated Support'],
                    cta: 'Contact Us',
                    highlighted: false
                }
            ]
        },
        schema: {
            type: 'object',
            properties: {
                title: { type: 'string', title: 'Section Title' },
                subtitle: { type: 'string', title: 'Subtitle' },
                items: {
                    type: 'array',
                    title: 'Pricing Plans',
                    items: {
                        type: 'object',
                        properties: {
                            name: { type: 'string', title: 'Plan Name' },
                            price: { type: 'string', title: 'Price' },
                            period: { type: 'string', title: 'Period (e.g., /month)' },
                            cta: { type: 'string', title: 'Button Text' }
                        }
                    }
                }
            }
        }
    },
    {
        type: 'ziro:form',
        name: 'Form (Embedded)',
        description: 'Embed a form from the Forms module.',
        category: 'form',
        icon: 'ClipboardList',
        defaultProps: {
            formId: '',
            title: 'Contact Us',
            showTitle: true
        },
        schema: {
            type: 'object',
            properties: {
                formId: {
                    type: 'string',
                    title: 'Form ID',
                    description: 'The ID of the form to embed (copy from Forms section)'
                },
                title: { type: 'string', title: 'Form Title' },
                showTitle: { type: 'boolean', title: 'Show Title', default: true }
            }
        }
    },
    {
        type: 'ziro:video',
        name: 'Video',
        description: 'Embed a video from YouTube or Vimeo.',
        category: 'media',
        icon: 'Video',
        defaultProps: {
            url: '',
            autoplay: false,
            controls: true
        },
        schema: {
            type: 'object',
            properties: {
                url: { type: 'string', title: 'Video URL' },
                autoplay: { type: 'boolean', title: 'Autoplay' },
                controls: { type: 'boolean', title: 'Show Controls', default: true }
            }
        }
    },
    {
        type: 'ziro:map',
        name: 'Map',
        description: 'Embed a Google Map.',
        category: 'content',
        icon: 'Map',
        defaultProps: {
            address: '',
            zoom: 14,
            height: 400
        },
        schema: {
            type: 'object',
            properties: {
                address: { type: 'string', title: 'Address' },
                zoom: { type: 'number', title: 'Zoom Level', default: 14 },
                height: { type: 'number', title: 'Height (px)', default: 400 }
            }
        }
    }
];

