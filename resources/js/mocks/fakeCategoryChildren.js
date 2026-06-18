export const FAKE_CATEGORY_CHILDREN = {
    "computer-laptop": [
        {
            id: "dslr-cameras",
            label: "DSLR Cameras",
            children: [
                {
                    id: "canon",
                    label: "Canon",
                    url: "/products?brand=canon",
                },
                {
                    id: "nikon",
                    label: "Nikon",
                    url: "/products?brand=nikon",
                },
                {
                    id: "sony",
                    label: "Sony",
                    url: "/products?brand=sony",
                },
            ],
        },
        {
            id: "mirrorless-cameras",
            label: "Mirrorless Cameras",
            children: [
                { id: "sony-a", label: "Sony Alpha" },
                { id: "fuji", label: "Fujifilm" },
            ],
        },
        {
            id: "lenses",
            label: "Lenses",
            children: [
                { id: "wide", label: "Wide Angle" },
                { id: "tele", label: "Telephoto" },
            ],
        },
        {
            id: "accessories",
            label: "Accessories",
            children: [
                { id: "tripod", label: "Tripods" },
                { id: "bags", label: "Camera Bags" },
            ],
        },
    ],

    "smartphones-tablets": [
        {
            id: "smartphones",
            label: "Smartphones",
            display_order: 1,
            children: [
                { id: "iphone", label: "Apple iPhone" },
                { id: "samsung", label: "Samsung Galaxy" },
            ],
        },
        {
            id: "tablets",
            label: "Tablets",
            display_order: 2,
            children: [{ id: "ipad", label: "Apple iPad" }],
        },
        {
            id: "accessories",
            label: "Accessories",
            display_order: 3,
            children: [{ id: "case", label: "Phone Case" }],
        },
        {
            id: "sim",
            label: "SIM",
            display_order: 4,
            children: [{ id: "prepaid", label: "Prepaid SIM" }],
        },
    ],
};
