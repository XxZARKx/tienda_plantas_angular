import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';
import { AuthService } from '../../auth/auth.service';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-cart',
    standalone: true,
    imports: [CommonModule, RouterLink, FormsModule],
    templateUrl: './cart.component.html',
    styleUrls: ['./cart.component.css']
})
export class CartComponent {
    cartService = inject(CartService);
    orderService = inject(OrderService);
    authService = inject(AuthService);
    
    paymentMethods = [
        { id: 'cash', name: 'Efectivo', icon: '💵' },
        { id: 'card', name: 'Tarjeta', icon: '💳' },
        { id: 'qr', name: 'QR (Yape/Plin)', icon: '📱' }
    ];
    
    selectedPaymentMethod: string = '';
    cardNumber: string = '';
    cardHolder: string = '';
    cardExpiry: string = '';
    cardCvc: string = '';

    increaseQuantity(itemId: number, currentQty: number) {
        this.cartService.updateQuantity(itemId, currentQty + 1);
    }

    decreaseQuantity(itemId: number, currentQty: number) {
        this.cartService.updateQuantity(itemId, currentQty - 1);
    }

    remove(itemId: number) {
        this.cartService.removeFromCart(itemId);
    }

    selectPaymentMethod(methodId: string) {
        this.selectedPaymentMethod = methodId;
    }

    get qrCodeUrl(): string {
        const total = this.cartService.totalPrice().toFixed(2);
        const data = `PAY_METODO_QR_TIENDA_PLANTAS_TOTAL_${total}`;
        return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${data}`;
    }

    checkout() {
        if (!this.selectedPaymentMethod) {
            alert('Por favor, selecciona un método de pago para continuar.');
            return;
        }

        const user = this.authService.getCurrentUser();
        if (!user) {
            alert('Debes iniciar sesión para finalizar la compra');
            return;
        }
        
        const method = this.paymentMethods.find(m => m.id === this.selectedPaymentMethod)?.name;
        
        // Create Order
        this.orderService.createOrder({
            id: Date.now().toString(),
            userId: user.email, 
            date: new Date(),
            items: this.cartService.cartItems(),
            total: this.cartService.totalPrice(),
            status: 'completed'
        });

        alert(`¡Gracias por tu compra! Tu pedido ha sido registrado con pago en: ${method}`);
        this.cartService.clearCart();
        this.selectedPaymentMethod = '';
    }
}
