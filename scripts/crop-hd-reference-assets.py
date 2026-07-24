from pathlib import Path
import colorsys

from PIL import Image


SOURCE = Path(r"D:\download")
OUTPUT = Path(r"D:\programs\orderApp\assets\reference-hd")
OUTPUT.mkdir(parents=True, exist_ok=True)


def crop_resize(source_name, box, output_name, size):
    image = Image.open(SOURCE / source_name).convert("RGB")
    image.crop(box).resize(size, Image.Resampling.LANCZOS).save(
        OUTPUT / output_name,
        "WEBP",
        quality=96,
        method=6,
    )


def pinkify_food(output_name, start_y):
    path = OUTPUT / output_name
    image = Image.open(path).convert("RGB")
    pixels = image.load()
    for y in range(start_y, image.height):
        for x in range(image.width):
            red, green, blue = pixels[x, y]
            hue, saturation, value = colorsys.rgb_to_hsv(red / 255, green / 255, blue / 255)
            if 0.055 <= hue <= 0.18 and saturation >= 0.16 and value >= 0.55:
                new_red, new_green, new_blue = colorsys.hsv_to_rgb(
                    0.97,
                    min(0.48, saturation + 0.08),
                    value,
                )
                pixels[x, y] = (
                    round(new_red * 255),
                    round(new_green * 255),
                    round(new_blue * 255),
                )
    image.save(path, "WEBP", quality=96, method=6)


crop_resize(
    "Kitty风格点菜小程序UI设计图 (3).png",
    (760, 620, 1290, 1050),
    "home-hero.webp",
    (530, 430),
)

category_source = "Kitty风格点菜小程序UI设计图 (2).png"
crop_resize(category_source, (350, 350, 800, 780), "category-breakfast.webp", (360, 344))
crop_resize(category_source, (1160, 350, 1610, 780), "category-lunch.webp", (360, 344))
crop_resize(category_source, (350, 1180, 800, 1610), "category-dinner.webp", (360, 344))
crop_resize(category_source, (1160, 1180, 1610, 1610), "category-drink.webp", (360, 344))
for category_file in (
    "category-breakfast.webp",
    "category-lunch.webp",
    "category-dinner.webp",
    "category-drink.webp",
):
    pinkify_food(category_file, 165)

nav_source = "Kitty风格点菜小程序UI设计图 (5).png"
crop_resize(nav_source, (130, 760, 500, 1130), "nav-ordering.webp", (300, 300))
crop_resize(nav_source, (600, 760, 980, 1130), "nav-favorites.webp", (300, 300))
crop_resize(nav_source, (1060, 760, 1450, 1130), "nav-orders.webp", (300, 300))
crop_resize(nav_source, (1520, 760, 1900, 1130), "nav-profile.webp", (300, 300))

texture = Image.open(SOURCE / nav_source).convert("RGB").crop((0, 0, 256, 256))
texture.save(OUTPUT / "pink-texture.webp", "WEBP", quality=92, method=6)
