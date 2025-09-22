import { Component, Input, Output, EventEmitter, OnInit, OnDestroy, ViewChild, ElementRef, Renderer2, ChangeDetectorRef } from '@angular/core';
import { WidgetModel } from '../../models/widget-model';
import { DashboardOptions } from '../dashboard/dashboard.component';

interface ResizeHandle {
  name: string;
  element: HTMLElement;
}

@Component({
  selector: 'ng-dashboard-widget',
  standalone: false,
  templateUrl: './widget.component.html',
  styleUrls: ['./widget.component.scss']
})
export class WidgetComponent implements OnInit, OnDestroy {
  @Input() widget!: WidgetModel;
  @Input() options: DashboardOptions = {};
  
  @Output() removeWidget = new EventEmitter<WidgetModel>();
  @Output() openSettings = new EventEmitter<WidgetModel>();
  @Output() widgetResized = new EventEmitter<{ widget: WidgetModel; size: { width: number; height: number } }>();

  @ViewChild('widgetElement', { static: true }) widgetElement!: ElementRef<HTMLElement>;
  @ViewChild('widgetContent', { static: true }) widgetContent!: ElementRef<HTMLElement>;

  public isEditingTitle = false;
  public editableTitle = '';
  
  private resizeHandles: ResizeHandle[] = [];
  private isResizing = false;
  private resizeDirection = '';
  private startMousePos = { x: 0, y: 0 };
  private startWidgetSize = { width: 0, height: 0 };
  private startWidgetPos = { top: 0, left: 0 };
  private mouseMoveListener?: () => void;
  private mouseUpListener?: () => void;

  constructor(
    private renderer: Renderer2,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.setupResizeHandles();
    this.applyWidgetStyles();
  }

  ngOnDestroy(): void {
    this.removeEventListeners();
  }

  private setupResizeHandles(): void {
    if (!this.widget.definition.resizable) {
      return;
    }

    const directions = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];
    const widgetEl = this.widgetElement.nativeElement;

    directions.forEach(direction => {
      const handle = this.renderer.createElement('div');
      this.renderer.addClass(handle, 'widget-resizer');
      this.renderer.addClass(handle, `widget-resizer-${direction}`);
      this.renderer.appendChild(widgetEl, handle);

      this.resizeHandles.push({ name: direction, element: handle });

      this.renderer.listen(handle, 'mousedown', (event: MouseEvent) => {
        this.startResize(event, direction);
      });
    });
  }

  private applyWidgetStyles(): void {
    const widgetEl = this.widgetElement.nativeElement;
    
    if (this.widget.style) {
      Object.keys(this.widget.style).forEach(key => {
        this.renderer.setStyle(widgetEl, key, this.widget.style[key]);
      });
    }

    if (this.widget.size) {
      this.renderer.setStyle(widgetEl, 'width', `${this.widget.size.width}px`);
      this.renderer.setStyle(widgetEl, 'height', `${this.widget.size.height}px`);
    }

    if (this.widget.position) {
      this.renderer.setStyle(widgetEl, 'position', 'absolute');
      this.renderer.setStyle(widgetEl, 'top', `${this.widget.position.top}px`);
      this.renderer.setStyle(widgetEl, 'left', `${this.widget.position.left}px`);
    }
  }

  private startResize(event: MouseEvent, direction: string): void {
    event.preventDefault();
    event.stopPropagation();

    this.isResizing = true;
    this.resizeDirection = direction;
    this.startMousePos = { x: event.clientX, y: event.clientY };
    
    const widgetEl = this.widgetElement.nativeElement;
    const rect = widgetEl.getBoundingClientRect();
    this.startWidgetSize = { width: rect.width, height: rect.height };
    this.startWidgetPos = { 
      top: parseInt(getComputedStyle(widgetEl).top) || 0,
      left: parseInt(getComputedStyle(widgetEl).left) || 0
    };

    this.mouseMoveListener = this.renderer.listen('document', 'mousemove', (e: MouseEvent) => {
      this.onMouseMove(e);
    });

    this.mouseUpListener = this.renderer.listen('document', 'mouseup', () => {
      this.stopResize();
    });

    this.renderer.addClass(widgetEl, 'widget-resizing');
  }

  private onMouseMove(event: MouseEvent): void {
    if (!this.isResizing) return;

    const deltaX = event.clientX - this.startMousePos.x;
    const deltaY = event.clientY - this.startMousePos.y;

    let newWidth = this.startWidgetSize.width;
    let newHeight = this.startWidgetSize.height;
    let newTop = this.startWidgetPos.top;
    let newLeft = this.startWidgetPos.left;

    if (this.resizeDirection.includes('e')) {
      newWidth = this.startWidgetSize.width + deltaX;
    }
    if (this.resizeDirection.includes('w')) {
      newWidth = this.startWidgetSize.width - deltaX;
      newLeft = this.startWidgetPos.left + deltaX;
    }
    if (this.resizeDirection.includes('s')) {
      newHeight = this.startWidgetSize.height + deltaY;
    }
    if (this.resizeDirection.includes('n')) {
      newHeight = this.startWidgetSize.height - deltaY;
      newTop = this.startWidgetPos.top + deltaY;
    }

    const minSize = this.widget.definition.minSize || { width: 100, height: 100 };
    const maxSize = this.widget.definition.maxSize || { width: 9999, height: 9999 };

    newWidth = Math.max(minSize.width, Math.min(maxSize.width, newWidth));
    newHeight = Math.max(minSize.height, Math.min(maxSize.height, newHeight));

    const widgetEl = this.widgetElement.nativeElement;
    this.renderer.setStyle(widgetEl, 'width', `${newWidth}px`);
    this.renderer.setStyle(widgetEl, 'height', `${newHeight}px`);
    
    if (this.resizeDirection.includes('n') || this.resizeDirection.includes('w')) {
      this.renderer.setStyle(widgetEl, 'top', `${newTop}px`);
      this.renderer.setStyle(widgetEl, 'left', `${newLeft}px`);
    }
  }

  private stopResize(): void {
    if (!this.isResizing) return;

    this.isResizing = false;
    this.resizeDirection = '';

    if (this.mouseMoveListener) {
      this.mouseMoveListener();
      this.mouseMoveListener = undefined;
    }
    if (this.mouseUpListener) {
      this.mouseUpListener();
      this.mouseUpListener = undefined;
    }

    const widgetEl = this.widgetElement.nativeElement;
    this.renderer.removeClass(widgetEl, 'widget-resizing');

    const rect = widgetEl.getBoundingClientRect();
    this.widget.size = { width: rect.width, height: rect.height };
    
    const computedStyle = getComputedStyle(widgetEl);
    this.widget.position = {
      top: parseInt(computedStyle.top) || 0,
      left: parseInt(computedStyle.left) || 0
    };

    this.widgetResized.emit({
      widget: this.widget,
      size: this.widget.size
    });
  }

  private removeEventListeners(): void {
    if (this.mouseMoveListener) {
      this.mouseMoveListener();
    }
    if (this.mouseUpListener) {
      this.mouseUpListener();
    }
  }

  public onRemoveWidget(): void {
    this.removeWidget.emit(this.widget);
  }

  public onOpenSettings(): void {
    this.openSettings.emit(this.widget);
  }

  public startEditTitle(): void {
    this.isEditingTitle = true;
    this.editableTitle = this.widget.title;
    this.cdr.detectChanges();
  }

  public saveTitle(): void {
    if (this.editableTitle.trim()) {
      this.widget.setTitle(this.editableTitle.trim());
    }
    this.isEditingTitle = false;
  }

  public cancelEditTitle(): void {
    this.isEditingTitle = false;
    this.editableTitle = this.widget.title;
  }

  public onTitleKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      this.saveTitle();
    } else if (event.key === 'Escape') {
      this.cancelEditTitle();
    }
  }

  public trackByWidget(index: number, widget: WidgetModel): string {
    return widget.storageHash;
  }
}
