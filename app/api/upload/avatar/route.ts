const MAX_FILE_SIZE = 2 * 1024 * 1024;

const ALLOWED_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
];

export async function POST(request: Request) {
    try {
        const apiKey = process.env.IMGBB_API_KEY;

        if (!apiKey) {
            return Response.json(
                { message: "Image upload is not configured." },
                { status: 500 }
            );
        }

        const formData = await request.formData();
        const image = formData.get("image");

        if (!(image instanceof File)) {
            return Response.json(
                { message: "Please select an image." },
                { status: 400 }
            );
        }

        if (!ALLOWED_TYPES.includes(image.type)) {
            return Response.json(
                { message: "Only JPG, PNG and WEBP images are allowed." },
                { status: 400 }
            );
        }

        if (image.size > MAX_FILE_SIZE) {
            return Response.json(
                { message: "Image size must be under 2MB." },
                { status: 400 }
            );
        }

        const uploadData = new FormData();
        uploadData.append("image", image);

        const response = await fetch(
            `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
            {
                method: "POST",
                body: uploadData,
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success || !result.data?.url) {
            return Response.json(
                { message: "Image upload failed. Please try again." },
                { status: 502 }
            );
        }

        return Response.json({
            url: result.data.url,
        });
    } catch {
        return Response.json(
            { message: "Something went wrong during image upload." },
            { status: 500 }
        );
    }
}