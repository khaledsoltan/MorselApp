import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CampaignService, TemplatesService } from '../../services';

@Component({
  selector: 'app-message-composer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './message-composer.html',
  styleUrl: './message-composer.css'
})
export class MessageComposerComponent {
  private campaignService = inject(CampaignService);
  private templatesService = inject(TemplatesService);

  // Expose signals
  readonly maleMessage = this.campaignService.maleMessage;
  readonly femaleMessage = this.campaignService.femaleMessage;
  readonly maleMessageLength = this.campaignService.maleMessageLength;
  readonly femaleMessageLength = this.campaignService.femaleMessageLength;
  readonly attachments = this.campaignService.attachments;
  readonly templateName = this.campaignService.templateName;
  readonly templateDescription = this.campaignService.templateDescription;

  readonly maxLength = 5000;
  isPreviewExpanded = true;
  showEmojiPicker = false;
  selectedCategory = 'smileys';

  // WhatsApp-style emoji categories
  readonly emojiCategories = [
    { name: 'smileys', icon: '😀', emojis: ['😀', '😃', '😄', '😁', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😜', '🤪', '😝', '🤑', '🤗', '🤭', '🤫', '🤔', '🤐', '🤨', '😐', '😑', '😶', '😏', '😒', '🙄', '😬', '🤥', '😌', '😔', '😪', '🤤', '😴', '😷', '🤒', '🤕', '🤢', '🤮', '🤧', '🥵', '🥶', '🥴', '😵', '🤯', '🤠', '🥳', '😎', '🤓', '🧐'] },
    { name: 'gestures', icon: '👋', emojis: ['👋', '🤚', '🖐️', '✋', '🖖', '👌', '🤌', '🤏', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆', '🖕', '👇', '☝️', '👍', '👎', '✊', '👊', '🤛', '🤜', '👏', '🙌', '👐', '🤲', '🤝', '🙏', '✍️', '💅', '🤳', '💪', '🦾', '🦿', '🦵', '🦶', '👂', '🦻', '👃', '🧠', '🫀', '🫁', '🦷', '🦴', '👀', '👁️', '👅', '👄'] },
    { name: 'hearts', icon: '❤️', emojis: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟', '☮️', '✝️', '☪️', '🕉️', '☸️', '✡️', '🔯', '🕎', '☯️', '☦️', '🛐', '⛎', '♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓', '🆔', '⚛️'] },
    { name: 'celebration', icon: '🎉', emojis: ['🎉', '🎊', '🎈', '🎂', '🎁', '🎀', '🎗️', '🏆', '🏅', '🥇', '🥈', '🥉', '⚽', '🏀', '🏈', '⚾', '🥎', '🎾', '🏐', '🏉', '🥏', '🎱', '🪀', '🏓', '🏸', '🏒', '🏑', '🥍', '🏏', '🪃', '🥅', '⛳', '🪁', '🏹', '🎣', '🤿', '🥊', '🥋', '🎽', '🛹', '🛼', '🛷', '⛸️', '🥌', '🎿', '⛷️', '🏂'] },
    { name: 'nature', icon: '🌸', emojis: ['🌸', '💮', '🏵️', '🌹', '🥀', '🌺', '🌻', '🌼', '🌷', '🌱', '🪴', '🌲', '🌳', '🌴', '🌵', '🌾', '🌿', '☘️', '🍀', '🍁', '🍂', '🍃', '🪹', '🪺', '🍄', '🌰', '🦀', '🦞', '🦐', '🦑', '🌍', '🌎', '🌏', '🌐', '🪨', '🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘', '🌙', '🌚', '🌛', '🌜', '☀️', '🌝', '🌞', '⭐', '🌟', '🌠', '☁️', '⛅', '🌤️', '🌥️', '🌦️', '🌧️', '🌨️', '🌩️', '🌪️', '🌫️', '🌬️', '🌈', '☔', '⚡', '❄️', '☃️', '⛄', '🔥', '💧', '🌊'] },
    { name: 'food', icon: '🍕', emojis: ['🍕', '🍔', '🍟', '🌭', '🥪', '🌮', '🌯', '🫔', '🥙', '🧆', '🥚', '🍳', '🥘', '🍲', '🫕', '🥣', '🥗', '🍿', '🧈', '🧂', '🥫', '🍱', '🍘', '🍙', '🍚', '🍛', '🍜', '🍝', '🍠', '🍢', '🍣', '🍤', '🍥', '🥮', '🍡', '🥟', '🥠', '🥡', '🦀', '🦞', '🦐', '🦑', '🦪', '🍦', '🍧', '🍨', '🍩', '🍪', '🎂', '🍰', '🧁', '🥧', '🍫', '🍬', '🍭', '🍮', '🍯', '🍼', '🥛', '☕', '🫖', '🍵', '🍶', '🍾', '🍷', '🍸', '🍹', '🍺', '🍻', '🥂', '🥃', '🫗', '🥤', '🧋', '🧃', '🧉', '🧊'] },
    { name: 'objects', icon: '💼', emojis: ['💼', '👜', '👝', '🛍️', '🎒', '🩴', '👞', '👟', '🥾', '🥿', '👠', '👡', '🩰', '👢', '👑', '👒', '🎩', '🎓', '🧢', '🪖', '⛑️', '💄', '💍', '💎', '🔇', '🔈', '🔉', '🔊', '📢', '📣', '📯', '🔔', '🔕', '🎼', '🎵', '🎶', '🎙️', '🎚️', '🎛️', '🎤', '🎧', '📻', '🎷', '🪗', '🎸', '🎹', '🎺', '🎻', '🪕', '🥁', '🪘', '📱', '📲', '☎️', '📞', '📟', '📠', '🔋', '🔌', '💻', '🖥️', '🖨️', '⌨️', '🖱️', '🖲️', '💽', '💾', '💿', '📀', '🧮', '🎥', '🎞️', '📽️', '🎬', '📺', '📷', '📸', '📹', '📼'] },
    { name: 'symbols', icon: '✅', emojis: ['✅', '❌', '❓', '❔', '❗', '❕', '⭕', '🚫', '💯', '🔴', '🟠', '🟡', '🟢', '🔵', '🟣', '🟤', '⚫', '⚪', '🟥', '🟧', '🟨', '🟩', '🟦', '🟪', '🟫', '⬛', '⬜', '◼️', '◻️', '◾', '◽', '▪️', '▫️', '🔶', '🔷', '🔸', '🔹', '🔺', '🔻', '💠', '🔘', '🔳', '🔲', '🏁', '🚩', '🎌', '🏴', '🏳️', '🏳️‍🌈', '🏳️‍⚧️', '🏴‍☠️', '🇸🇦', '🇪🇬', '🇦🇪', '🇯🇴', '🇱🇧', '🇸🇾', '🇮🇶', '🇰🇼', '🇶🇦', '🇧🇭', '🇴🇲', '🇾🇪', '🇵🇸', '🇲🇦', '🇹🇳', '🇩🇿', '🇱🇾', '🇸🇩'] }
  ];

  getCurrentEmojis(): string[] {
    const category = this.emojiCategories.find(c => c.name === this.selectedCategory);
    return category ? category.emojis : [];
  }

  selectCategory(name: string): void {
    this.selectedCategory = name;
  }

  toggleEmojiPicker(): void {
    this.showEmojiPicker = !this.showEmojiPicker;
  }

  insertEmoji(emoji: string): void {
    const currentMale = this.maleMessage();
    const currentFemale = this.femaleMessage();
    this.campaignService.setMaleMessage(currentMale + emoji);
    this.campaignService.setFemaleMessage(currentFemale + emoji);
  }

  // Sample preview messages
  readonly sampleMalePreview = `السلام عليكم، نتمنى لكم رمضان كريم 🌙❤️
دي فرصة حلوة اوي عشان نشكر كل
دلوقتي شركة هايد بارك-Hyde park دازلة بـ مشروع جديد في التجمع السادس 🏠 المشروع ده هنعمل فلل و اراضي سكني و دي اول مرة هيتزلوا فيها بأراضي
و دلوقتي هما بيجمعوا اشتراكات و ناريين بأسعار حلوة جداً`;

  readonly sampleFemalePreview = `السلام عليكم، نتمنى لكِ رمضان كريم 🌙❤️
دي فرصة حلوة اوي عشان نشكر كل
دلوقتي شركة هايد بارك-Hyde park دازلة بـ مشروع جديد في التجمع السادس 🏠 المشروع ده هنعمل فلل و اراضي سكني و دي اول مرة هيتزلوا فيها بأراضي
و دلوقتي هما بيجمعوا اشتراكات و ناريين بأسعار حلوة جداً`;

  onMaleMessageChange(value: string): void {
    this.campaignService.setMaleMessage(value);
  }

  onFemaleMessageChange(value: string): void {
    this.campaignService.setFemaleMessage(value);
  }

  clearTemplateInfo(): void {
    this.campaignService.clearTemplateInfo();
  }

  togglePreview(): void {
    this.isPreviewExpanded = !this.isPreviewExpanded;
  }

  saveAsTemplate(): void {
    const maleMsg = this.maleMessage();
    if (maleMsg) {
      this.templatesService.addTemplate({
        title: 'New Template',
        content: maleMsg,
        type: 'user',
        icon: '📝'
      });
    }
  }

  onFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      Array.from(input.files).forEach(file => {
        this.campaignService.addAttachment({
          name: file.name,
          size: file.size,
          type: file.type
        });
      });
    }
  }

  removeAttachment(id: number): void {
    this.campaignService.removeAttachment(id);
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  insertVariable(variable: string): void {
    const variableMap: Record<string, string> = {
      'arabicName': '{الاسم_بالعربي}',
      'englishName': '{English_Name}'
    };
    const placeholder = variableMap[variable] || `{${variable}}`;
    // For now, append to both messages
    const currentMale = this.maleMessage();
    const currentFemale = this.femaleMessage();
    this.campaignService.setMaleMessage(currentMale + placeholder);
    this.campaignService.setFemaleMessage(currentFemale + placeholder);
  }
}
