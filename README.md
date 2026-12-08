# ProductManagementSystem

PROJECT DEMO LINK
https://productmanagementsystem-production-06f6c35d.up.railway.app/



# Product Management System

## Project Overview

A full-stack Laptop Product Management System developed using HTML, CSS, Bootstrap, JavaScript, Spring Boot, and MySQL. It provides a responsive dashboard to manage laptop products, monitor stock, and generate inventory reports.

The system supports laptop brands such as HP, Dell, Lenovo, ASUS, Acer, Apple, and MSI.

## Key Features

- **Dashboard:** View total products, stock status, and low-stock alerts.
- **Add Product:** Add laptops with price, quantity, RAM, storage, processor, and description.
- **Automatic Product ID:** Automatically generate unique product IDs.
- **Category Selection:** Select product categories using a dropdown menu.
- **Auto-Fill:** Automatically populate details of known laptop models.
- **Edit & Update:** Modify product details while keeping the product name fixed.
- **Delete Product:** Remove products with confirmation.
- **Search & Sort:** Search laptops and sort by quantity.
- **Reports:** Filter by minimum price, category, and top stock.
- **Notifications:** Display success messages after product operations.
- **Validation:** Prevent invalid prices, quantities, and product names.

## Technologies Used

- **Frontend:** HTML5, CSS3, Bootstrap 5, JavaScript
- **Backend:** Java 17, Spring Boot, REST API
- **Database:** MySQL
- **ORM:** Spring Data JPA, Hibernate
- **Build Tool:** Maven
- **IDE:** Eclipse
- **Testing:** Postman
- **Version Control:** Git & GitHub
- **Cloud Deployment:** Railway

## System Architecture

```
User / Web Browser
        ↓
HTML + CSS + Bootstrap + JavaScript
        ↓
Spring Boot REST Controller
        ↓
Service Layer (Business Logic)
        ↓
Spring Data JPA Repository
        ↓
MySQL Database
```

## REST API Operations

| Operation | HTTP Method |
|-----------|-------------|
| Add Product | POST |
| View Products | GET |
| Update Product | PUT |
| Delete Product | DELETE |
| Price Report | GET |
| Category Report | GET |
| Top Stock Report | GET |

## Conclusion

The Product Management System simplifies laptop inventory management through an interactive frontend, Spring Boot REST APIs, and MySQL database integration. It improves product tracking, stock monitoring, and inventory reporting.

**Note:** This is an academic demonstration project. Product prices and sample specifications are illustrative.


![PRODUCTMANAGAEMENTSYSTEM](https://github.com/MADAN2007/ProductManagementSystem/blob/main/Product%20Maanagement%20System.png?raw=true) 
 

![ADD PRODUCT1](https://github.com/MADAN2007/ProductManagementSystem/blob/main/AddProduct11.png?raw=true)




![Update2](https://github.com/MADAN2007/ProductManagementSystem/blob/main/Updatep2.png?raw=true)

![Update1](https://github.com/MADAN2007/ProductManagementSystem/blob/main/Updatep1.png?raw=true)



![DELETE PRODUCT1](https://github.com/MADAN2007/ProductManagementSystem/blob/main/DeleteP1.png?raw=true)


![DELETE PRODUCT2](https://github.com/MADAN2007/ProductManagementSystem/blob/main/DeleteProduct2.png?raw=true)


![MINPRICE](https://github.com/MADAN2007/ProductManagementSystem/blob/main/MinPriceOutput.png?raw=true)

![CategoryOutput](https://github.com/MADAN2007/ProductManagementSystem/blob/main/CategoryOutput.png?raw=true)






