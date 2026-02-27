sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast"
], function (Controller, JSONModel, MessageToast) {
    "use strict";

    return Controller.extend("com.sapui5.project2.project2.controller.Main", {

        onInit: function () {

            // Local Model for calculations
            var oLocalData = {
                lowStock: 0,
                overStock: 0,
                totalProducts: 0,
                chartData: [],
                Products: [],
                Suppliers: []
            };

            var oLocalModel = new JSONModel(oLocalData);
            this.getView().setModel(oLocalModel, "local");

            this._loadMockData();
        },

        /* ================= LOAD MOCK DATA ================= */
        _loadMockData: function () {

            var aProducts = [
                { ProductName: "Laptop", UnitsInStock: 5, ReorderLevel: 10 },
                { ProductName: "Mouse", UnitsInStock: 50, ReorderLevel: 20 },
                { ProductName: "Keyboard", UnitsInStock: 3, ReorderLevel: 15 }
            ];

            var aSuppliers = [
                { CompanyName: "Supplier A", Price: 100, DeliveryDays: 3 },
                { CompanyName: "Supplier B", Price: 90, DeliveryDays: 5 },
                { CompanyName: "Supplier C", Price: 110, DeliveryDays: 2 }
            ];

            var oLocalModel = this.getView().getModel("local");

            oLocalModel.setProperty("/Products", aProducts);
            oLocalModel.setProperty("/Suppliers", aSuppliers);

            this._calculateInventoryRisk();
            this._calculateSupplierScore();
        },

        /* ================= INVENTORY RISK ================= */
        _calculateInventoryRisk: function () {

            var oModel = this.getView().getModel("local");
            var aProducts = oModel.getProperty("/Products");

            var lowStock = 0;
            var overStock = 0;

            aProducts.forEach(function (item) {

                // Recommended Quantity
                if (item.UnitsInStock < item.ReorderLevel) {
                    item.RecommendedQty = item.ReorderLevel - item.UnitsInStock + 5;
                    item.RiskStatus = "Low Stock";
                    item.RiskState = "Error";
                    lowStock++;
                } else if (item.UnitsInStock > item.ReorderLevel * 2) {
                    item.RecommendedQty = 0;
                    item.RiskStatus = "Over Stock";
                    item.RiskState = "Warning";
                    overStock++;
                } else {
                    item.RecommendedQty = 0;
                    item.RiskStatus = "Normal";
                    item.RiskState = "Success";
                }
            });

            oModel.setProperty("/lowStock", lowStock);
            oModel.setProperty("/overStock", overStock);
            oModel.setProperty("/totalProducts", aProducts.length);
            oModel.setProperty("/chartData", aProducts);
            oModel.refresh();
        },

        /* ================= REORDER CHANGE ================= */
        onReorderChange: function () {
            this._calculateInventoryRisk();
            MessageToast.show("Reorder level updated");
        },

        /* ================= SUPPLIER SCORING ================= */
        _calculateSupplierScore: function () {

            var oModel = this.getView().getModel("local");
            var aSuppliers = oModel.getProperty("/Suppliers");

            var priceWeight = 0.6;
            var deliveryWeight = 0.4;

            var minPrice = Math.min(...aSuppliers.map(s => s.Price));
            var minDelivery = Math.min(...aSuppliers.map(s => s.DeliveryDays));

            aSuppliers.forEach(function (supplier) {

                supplier.PriceScore = (supplier.Price / minPrice).toFixed(2);
                supplier.DeliveryScore = (supplier.DeliveryDays / minDelivery).toFixed(2);

                supplier.FinalScore = (
                    (supplier.PriceScore * priceWeight) +
                    (supplier.DeliveryScore * deliveryWeight)
                ).toFixed(2);
            });

            oModel.refresh();
        }

    });
});