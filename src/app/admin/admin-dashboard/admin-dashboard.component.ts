import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../auth/auth.service';
import { PlantService } from '../../services/plant.service';
import { OrderService } from '../../services/order.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Plant } from '../../plant.model';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-dashboard glassmorphism">
      <h2>Panel de Administración</h2>
      
      <div class="tabs">
        <button [class.active]="activeTab === 'users'" (click)="activeTab = 'users'">Usuarios</button>
        <button [class.active]="activeTab === 'plants'" (click)="activeTab = 'plants'">Inventario</button>
        <button [class.active]="activeTab === 'orders'" (click)="activeTab = 'orders'">Ventas</button>
      </div>

      <!-- TAB USUARIOS -->
      @if (activeTab === 'users') {
        <div class="tab-content">
          <h3>Gestión de Usuarios</h3>
          <p>Total de usuarios: {{ users.length }}</p>
          <table>
            <thead>
              <tr><th>Email</th><th>Rol</th><th>Acciones</th></tr>
            </thead>
            <tbody>
              @for (user of users; track user.email) {
                <tr>
                  <td>{{ user.email }}</td>
                  <td>{{ user.role }}</td>
                  <td>
                    @if (user.role !== 'admin') {
                      <button class="btn-delete" (click)="deleteUser(user.email)">Eliminar</button>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }

      <!-- TAB INVENTARIO -->
      @if (activeTab === 'plants') {
        <div class="tab-content">
          <h3>Gestión de Inventario</h3>
          
          <button class="btn-add" (click)="showAddPlantForm = !showAddPlantForm">
            {{ showAddPlantForm ? 'Cancelar' : '+ Agregar Nueva Planta' }}
          </button>

          @if (showAddPlantForm) {
            <div class="add-plant-form glassmorphism">
              <h4>Nueva Planta</h4>
              <input [(ngModel)]="newPlant.name" placeholder="Nombre" />
              <input [(ngModel)]="newPlant.description" placeholder="Descripción" />
              <input [(ngModel)]="newPlant.price" type="number" placeholder="Precio" />
              <input [(ngModel)]="newPlant.stock" type="number" placeholder="Stock Inicial" />
              <input [(ngModel)]="newPlant.imageUrl" placeholder="URL Imagen" />
              <select [(ngModel)]="newPlant.tipo">
                <option value="Interior">Interior</option>
                <option value="Exterior">Exterior</option>
                <option value="Suculenta">Suculenta</option>
                <option value="Con flor">Con flor</option>
              </select>
              <button (click)="addPlant()">Guardar Planta</button>
            </div>
          }

          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Precio</th>
                <th>Stock</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              @for (plant of plants; track plant.id) {
                <tr>
                  <td>{{ plant.id }}</td>
                  <td>{{ plant.name }}</td>
                  <td>{{ plant.price | currency:'PEN':'S/ ' }}</td>
                  <td>
                    <div class="stock-control">
                      <button (click)="updateStock(plant, -1)">-</button>
                      <span>{{ plant.stock }}</span>
                      <button (click)="updateStock(plant, 1)">+</button>
                    </div>
                  </td>
                  <td>
                    <button class="btn-delete" (click)="deletePlant(plant.id)">Eliminar</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }

      <!-- TAB VENTAS -->
      @if (activeTab === 'orders') {
        <div class="tab-content">
          <h3>Historial de Ventas</h3>
          <table>
            <thead>
              <tr>
                <th>ID Pedido</th>
                <th>Usuario</th>
                <th>Fecha</th>
                <th>Total</th>
                <th>Items</th>
              </tr>
            </thead>
            <tbody>
              @for (order of orders; track order.id) {
                <tr>
                  <td>{{ order.id }}</td>
                  <td>{{ order.userId }}</td>
                  <td>{{ order.date | date:'short' }}</td>
                  <td>{{ order.total | currency:'PEN':'S/ ' }}</td>
                  <td>
                    <ul>
                      @for (item of order.items; track item.plant.id) {
                        <li>{{ item.quantity }}x {{ item.plant.name }}</li>
                      }
                    </ul>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
  styles: [`
    .admin-dashboard { padding: 30px; margin: 20px; }
    .glassmorphism {
      background: rgba(255, 255, 255, 0.15);
      backdrop-filter: blur(10px);
      border-radius: 16px;
      border: 1px solid rgba(255, 255, 255, 0.2);
    }
    
    .tabs { display: flex; gap: 10px; margin-bottom: 20px; }
    .tabs button {
      background: transparent; border: none; color: white; padding: 10px 20px; cursor: pointer; border-bottom: 2px solid transparent;
    }
    .tabs button.active { border-bottom-color: #4CAF50; font-weight: bold; }

    table { width: 100%; border-collapse: collapse; margin-top: 15px; }
    th, td { padding: 12px; text-align: left; border-bottom: 1px solid rgba(255,255,255,0.3); }
    
    .btn-delete { background: #ff4444; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer; }
    .btn-add { background: #4CAF50; color: white; border: none; padding: 10px; border-radius: 4px; cursor: pointer; margin-bottom: 10px; }
    
    .stock-control { display: flex; align-items: center; gap: 10px; }
    .stock-control button { width: 25px; height: 25px; border-radius: 50%; border: none; cursor: pointer; }

    .add-plant-form { padding: 20px; margin-bottom: 20px; display: flex; flex-direction: column; gap: 10px; }
    .add-plant-form input, .add-plant-form select { padding: 8px; border-radius: 4px; border: 1px solid #ddd; }
  `]
})
export class AdminDashboardComponent implements OnInit {
  activeTab: 'users' | 'plants' | 'orders' = 'users';
  
  users: any[] = [];
  plants: Plant[] = [];
  orders: any[] = []; 


  showAddPlantForm = false;
  newPlant: Partial<Plant> = {
    name: '', description: '', price: 0, stock: 10, tipo: 'Interior', imageUrl: 'https://via.placeholder.com/150'
  };

  constructor(
    private authService: AuthService,
    private plantService: PlantService,
    private orderService: OrderService
  ) { }

  ngOnInit(): void {
    if (!this.authService.isAdmin()) {

    }
    this.refreshData();
  }

  refreshData() {
    this.users = this.authService.getAllUsers();
    this.plants = this.plantService.getPlants();
    this.orders = this.orderService.getOrders()(); 
  }

  
  deleteUser(email: string) {
    if (confirm(`¿Estás seguro de eliminar a ${email}?`)) {
      this.authService.deleteUser(email);
      this.refreshData();
    }
  }

  
  updateStock(plant: Plant, change: number) {
    const newStock = Math.max(0, plant.stock + change);
    this.plantService.updateStock(plant.id, newStock);
    
  }

  deletePlant(id: number) {
    if (confirm('¿Eliminar esta planta del catálogo?')) {
      this.plantService.deletePlant(id);
      this.refreshData(); 
    }
  }

  addPlant() {
    if (!this.newPlant.name || !this.newPlant.price) {
      alert('Nombre y precio son requeridos');
      return;
    }
    
    const plantToAdd = { ...this.newPlant } as Plant;
    this.plantService.addPlant(plantToAdd);
    
    
    this.newPlant = { name: '', description: '', price: 0, stock: 10, tipo: 'Interior', imageUrl: 'https://via.placeholder.com/150' };
    this.showAddPlantForm = false;
    this.refreshData();
  }
}
