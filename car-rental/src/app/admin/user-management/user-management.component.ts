import { Component, OnInit } from '@angular/core';
import { UserService } from '../../services/user.service';
import { ToastService } from '../shared/services/toast.service';

@Component({
  selector: 'app-user-management',
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.css']
})
export class UserManagementComponent implements OnInit {
  users: any[] = [];
  filteredUsers: any[] = [];
  currentPage = 1;
  usersPerPage = 10;
  isLoading = false;
  searchTerm = '';
  selectedRole = '';
  selectedStatus = '';

  showAddModal = false;
  showEditModal = false;
  showDeleteModal = false;
  showViewModal = false;

  currentUser: any = null;
  newUser: any = {
    name: '',
    email: '',
    phone: '',
    role: 'customer',
    status: 'active'
  };

  constructor(
    private userService: UserService,
    public toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.isLoading = true;
    this.userService.getCustomers().subscribe({
      next: (response: any) => {
        this.users = response;
        this.filteredUsers = response;
        this.isLoading = false;
      },
      error: (error: any) => {
        console.error('Error loading users:', error);
        this.isLoading = false;
        this.toastService.show('Error loading users');
      }
    });
  }

  filterUsers(): void {
    this.filteredUsers = this.users.filter(user => {
      const matchesSearch = !this.searchTerm || 
        user.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(this.searchTerm.toLowerCase());
      
      const matchesRole = !this.selectedRole || user.role === this.selectedRole;
      const matchesStatus = !this.selectedStatus || user.status === this.selectedStatus;
      
      return matchesSearch && matchesRole && matchesStatus;
    });
  }

  get paginatedUsers(): any[] {
    const startIndex = (this.currentPage - 1) * this.usersPerPage;
    const endIndex = startIndex + this.usersPerPage;
    return this.filteredUsers.slice(startIndex, endIndex);
  }

  get totalPages(): number {
    return Math.ceil(this.filteredUsers.length / this.usersPerPage);
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  viewUser(user: any): void {
    this.currentUser = user;
    this.showViewModal = true;
  }

  editUser(user: any): void {
    this.currentUser = { ...user };
    this.showEditModal = true;
  }

  addUser(): void {
    // Note: createUser method doesn't exist in UserService
    // This would need to be implemented in the backend
    this.toastService.show('User creation not implemented in current service');
  }

  updateUser(): void {
    this.userService.updateUserById(this.currentUser.id, this.currentUser).subscribe({
      next: (response: any) => {
        const index = this.users.findIndex(u => u.id === this.currentUser.id);
        if (index !== -1) {
          this.users[index] = response;
          this.filterUsers();
        }
        this.showEditModal = false;
        this.toastService.show('User updated successfully');
      },
      error: (error: any) => {
        console.error('Error updating user:', error);
        this.toastService.show('Error updating user');
      }
    });
  }

  deleteUser(): void {
    // Note: deleteUser method doesn't exist in UserService
    // This would need to be implemented in the backend
    this.toastService.show('User deletion not implemented in current service');
  }

  resetAddForm(): void {
    this.newUser = {
      name: '',
      email: '',
      phone: '',
      role: 'customer',
      status: 'active'
    };
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'active': return 'status-active';
      case 'inactive': return 'status-inactive';
      case 'suspended': return 'status-suspended';
      default: return 'status-unknown';
    }
  }

  getRoleClass(role: string): string {
    switch (role) {
      case 'admin': return 'role-admin';
      case 'customer': return 'role-customer';
      case 'manager': return 'role-manager';
      default: return 'role-unknown';
    }
  }

  closeAddModal(): void {
    this.showAddModal = false;
    this.resetAddForm();
  }

  closeEditModal(): void {
    this.showEditModal = false;
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
  }

  closeViewModal(): void {
    this.showViewModal = false;
  }
} 