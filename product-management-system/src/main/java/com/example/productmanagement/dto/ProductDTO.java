
package com.example.productmanagement.dto;

import java.math.BigDecimal;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.*;

public class ProductDTO {

    private static final Map<String, Set<String>> CATEGORY_RULES =
        Map.ofEntries(

        Map.entry("Stationery", Set.of(
            "book", "books", "notebook", "notebooks",
            "pen", "pens", "pencil", "pencils", "eraser",
            "scale", "ruler", "paper", "marker", "stapler",
            "diary", "register", "exercise book",
            "school book", "sketch book", "writing pad"
        )),

        Map.entry("Electronics", Set.of(
            "mobile", "mobile phone", "phone",
            "smartphone", "laptop", "television", "tv",
            "camera", "tablet", "smartwatch",
            "headphones", "speaker"
        )),

        Map.entry("Computer Accessories", Set.of(
            "keyboard", "mouse", "pendrive", "pen drive",
            "monitor", "usb cable", "webcam",
            "mouse pad", "printer", "charger"
        )),

        Map.entry("Furniture", Set.of(
            "chair", "table", "sofa", "bed", "desk",
            "cupboard", "office chair", "office table",
            "wardrobe"
        )),

        Map.entry("Home Appliances", Set.of(
            "refrigerator", "fridge", "mixer",
            "washing machine", "fan", "microwave",
            "oven", "iron", "kettle", "air conditioner"
        )),

        Map.entry("Clothing", Set.of(
            "shirt", "t shirt", "jeans", "dress",
            "trousers", "saree", "jacket", "kurta", "shorts"
        )),

        Map.entry("Groceries", Set.of(
            "rice", "sugar", "oil", "salt", "wheat",
            "flour", "milk", "tea", "coffee", "dal"
        )),

        Map.entry("Sports", Set.of(
            "football", "volleyball", "basketball",
            "cricket bat", "cricket ball", "tennis ball",
            "tennis racket", "shuttlecock", "bat",
            "badminton racket", "soccer ball", "rugby ball"
        )),

        Map.entry("Books", Set.of(
            "novel", "dictionary", "textbook",
            "story book", "comic book", "encyclopedia"
        )),

        Map.entry("Beauty and Personal Care", Set.of(
            "shampoo", "soap", "face wash", "conditioner",
            "moisturizer", "toothpaste", "sunscreen",
            "lipstick"
        )),

        Map.entry("Toys", Set.of(
            "teddy bear", "doll", "toy car",
            "puzzle", "building blocks"
        ))
    );

    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    private Integer productId;

    @NotBlank(message = "Product name is required")
    @Size(max = 100, message = "Product name must be at most 100 characters")
    @Pattern(
        regexp = "[A-Za-z ]+",
        message = "Only letters and spaces are allowed. No numbers or special characters."
    )
    private String productName;

    @NotBlank(message = "Category is required")
    @Size(max = 50, message = "Category must be at most 50 characters")
    private String category;

    @NotNull(message = "Price is required")
    @DecimalMin(value = "0.01", message = "Price must be greater than zero")
    @Digits(integer = 8, fraction = 2)
    private BigDecimal price;

    @NotNull(message = "Quantity is required")
    @Min(value = 1, message = "Quantity must be at least 1")
    @Max(value = 50, message = "Quantity must not exceed 50")
    private Integer quantity;

    private boolean lowStock;

    @JsonIgnore
    @AssertTrue(message = "Product name must match its registered category")
    public boolean isCategoryMatching() {

        if (productName == null || category == null) {
            return false;
        }

        String name = productName.trim()
            .toLowerCase(Locale.ROOT)
            .replaceAll(" +", " ");

        return CATEGORY_RULES
            .getOrDefault(category.trim(), Set.of())
            .contains(name);
    }

    public Integer getProductId() {
        return productId;
    }

    public void setProductId(Integer productId) {
        this.productId = productId;
    }

    public String getProductName() {
        return productName;
    }

    public void setProductName(String productName) {
        this.productName = productName;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public boolean isLowStock() {
        return lowStock;
    }

    public void setLowStock(boolean lowStock) {
        this.lowStock = lowStock;
    }
}
