import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-chatbot',
  imports: [CommonModule],
  templateUrl: './chatbot.component.html',
  styleUrl: './chatbot.component.css',
})
export class ChatbotComponent {
  openChat() {
    window.open('https://console.dialogflow.com/api-client/demo/embedded/331c4071-0e3e-455c-9ce1-c3c25054ab83', '_blank');
  }
  isOpen = false;
  closeChat() {
    this.isOpen = false;
  }
  toggleChat() {
    this.isOpen = !this.isOpen;
  }


}
