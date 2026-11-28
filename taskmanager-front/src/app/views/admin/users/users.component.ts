import {Component, inject, OnInit} from '@angular/core';
import {SectionHeaderComponent} from "../../../shared/components/section-header/section-header.component";
import {BreadcrumbItem} from '../../../types/breadcramb-item.type';
import {User} from '../../../types/user.type';
import {FormBuilder, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {DatePipe, NgClass} from '@angular/common';
import {Store} from '@ngrx/store';
import {createUser, deleteUser, loadAllUsers, updateUser, updateUserRole} from '../../../store/users/user.actions';
import {selectAllUsers} from '../../../store/users/user.selectors';
import {UpdateUser} from '../../../types/update-user.type';
import {ToastrService} from 'ngx-toastr';
import {CreateUser} from '../../../types/create-user.type';

@Component({
  selector: 'app-users',
  imports: [
    SectionHeaderComponent,
    FormsModule,
    DatePipe,
    NgClass,
    ReactiveFormsModule
  ],
  templateUrl: './users.component.html',
  styleUrl: './users.component.scss'
})
export class UsersComponent implements OnInit {
  // Заголовок и хлебные крошки
  title: string = 'Пользователи';
  breadcrumbs: BreadcrumbItem[] = [{ label: 'Пользователи', url: '/admin/users' }];

  users: User[] = [];
  filteredUsers: User[] = [];
  searchTerm = '';
  pagedUsers: User[] = [];
  currentPage = 1;
  itemsPerPage = 10;
  totalPages = 1;

  isModalOpen: boolean = false;
  isRoleModalOpen: boolean = false;
  modalMode: 'create' | 'edit' | 'view' = 'create';
  selectedUser: User | null = null;

  private fb: FormBuilder = inject(FormBuilder);
  private store: Store = inject(Store);
  private toastr: ToastrService = inject(ToastrService);

  userForm = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    username: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: [''],
    roleName: [''],
  });

  roleForm = this.fb.group({
    roleId: [null, Validators.required]
  });

  roles = [
    { id: 1, name: 'пользователь' },
    { id: 2, name: 'администратор' },
    { id: 3, name: 'главный администратор' }
  ];

  ngOnInit() {
    this.store.dispatch(loadAllUsers());
    this.store.select(selectAllUsers).subscribe(
      (user: any) => {
        this.users = user;
        this.filterUsers();
      }
    );
  }

  filterUsers() {
    const term = this.searchTerm.toLowerCase();

    this.filteredUsers = this.users.filter(
      user =>
        user.firstName.toLowerCase().includes(term) ||
        user.lastName.toLowerCase().includes(term) ||
        user.username.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term)
    );

    this.totalPages = Math.ceil(this.filteredUsers.length / this.itemsPerPage);
    this.currentPage = 1;
    this.updatePagedUsers();
  }

  updatePagedUsers() {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.pagedUsers = this.filteredUsers.slice(startIndex, endIndex);
  }

  goToPage(page: number) {
    this.currentPage = page;
    this.updatePagedUsers();
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  openModal(mode: 'create' | 'edit' | 'view', user?: User) {
    this.modalMode = mode;
    this.selectedUser = user || null;
    this.isModalOpen = true;

    this.userForm.reset();

    if (user) {
      // Заполняем форму
      this.userForm.patchValue({
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
        email: user.email,
        roleName: user.roleName
      });

      if (mode === 'create') {
        this.userForm.get('password')?.enable();
      } else {
        this.userForm.get('password')?.disable();
      }
    } else {
      // При создании формы — всё по умолчанию
      this.userForm.get('password')?.enable();
    }
  }

  openRoleModal() {
    this.closeModal();
    this.isRoleModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
    this.modalMode = 'create';
  }

  closeRoleModal() {
    this.isRoleModalOpen = false;
  }

  onEditUser() {
    if (this.userForm.invalid || !this.selectedUser) return;

    const formValue = this.userForm.getRawValue();
    const updatedData: Partial<UpdateUser> = {};
    const original = this.selectedUser as UpdateUser;

    Object.keys(formValue).forEach((key) => {
      const typedKey = key as keyof UpdateUser;

      const currentValue = formValue[typedKey];
      const originalValue = original[typedKey];

      if (typeof currentValue === 'string') {
        const trimmed = currentValue.trim();
        if (trimmed !== originalValue) {
          updatedData[typedKey] = trimmed;
        }
      } else if (
        currentValue !== null &&
        currentValue !== originalValue
      ) {
        updatedData[typedKey] = currentValue;
      }
    });

    if (Object.keys(updatedData).length === 0) {
      this.toastr.info('Нет изменений для сохранения');
      return;
    }

    this.store.dispatch(updateUser({ id: this.selectedUser.id, data: updatedData }));
    this.closeModal();
  }

  onCreateUser() {
    if (this.userForm.invalid) return;

    const formValue = this.userForm.getRawValue() as Required<CreateUser>;

    const newUser: CreateUser = {
      firstName: formValue.firstName.trim(),
      lastName: formValue.lastName.trim(),
      username: formValue.username.trim(),
      email: formValue.email.trim(),
      password: formValue.password.trim(),
    };

    this.store.dispatch(createUser({ user: newUser }));
    this.closeModal();
  }

  onDeleteUser(id: number) {
    if (confirm('Вы уверены, что хотите удалить пользователя? Вместе с этим будут удалены все связанные с ним данные.')) {
      this.store.dispatch(deleteUser({ id }));
    }
  }

  onSaveRole() {
    console.log(this.roleForm.value)
    if (this.roleForm.invalid || !this.selectedUser) return;

    const roleId = this.roleForm.value.roleId;
    console.log(roleId)

    if (roleId == null) return;

    this.store.dispatch(updateUserRole({
      userId: this.selectedUser.id,
      roleId
    }));

    this.closeRoleModal();
    this.openModal('view', this.selectedUser);
  }
}
