import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  email: string = '';
  password: string = '';
  rememberMe: boolean = false;
  errorMessage: string = '';

  constructor(private router: Router) {}

  onSignIn() {
    if (this.email === 'admin' && this.password === 'admin') {
      this.router.navigate(['/home']);
    } else {
      this.errorMessage = 'Invalid credentials. Use admin/admin';
    }
  }
}
