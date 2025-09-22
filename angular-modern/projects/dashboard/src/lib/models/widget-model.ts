export interface WidgetDefinition {
  name: string;
  title?: string;
  description?: string;
  template?: string;
  templateUrl?: string;
  controller?: string;
  controllerAs?: string;
  config?: any;
  dataModelType?: any;
  dataModelOptions?: any;
  dataAttrName?: string;
  attrs?: { [key: string]: any };
  size?: {
    width: number;
    height: number;
  };
  minSize?: {
    width: number;
    height: number;
  };
  maxSize?: {
    width: number;
    height: number;
  };
  resizable?: boolean;
  style?: { [key: string]: any };
  settingsTemplate?: string;
  settingsController?: any;
}

export interface WidgetOptions {
  title?: string;
  name?: string;
  attrs?: { [key: string]: any };
  dataModelOptions?: any;
  style?: { [key: string]: any };
  size?: {
    width: number;
    height: number;
  };
  position?: {
    top: number;
    left: number;
  };
  storageHash?: string;
}

export class WidgetModel {
  public title: string;
  public name: string;
  public attrs: { [key: string]: any };
  public dataModelOptions: any;
  public style: { [key: string]: any };
  public size: { width: number; height: number };
  public position: { top: number; left: number };
  public storageHash: string;
  public definition: WidgetDefinition;

  constructor(definition: WidgetDefinition, options: WidgetOptions = {}) {
    this.definition = definition;
    this.title = options.title || definition.title || definition.name;
    this.name = options.name || definition.name;
    this.attrs = { ...definition.attrs, ...options.attrs };
    this.dataModelOptions = options.dataModelOptions || definition.dataModelOptions;
    this.style = { ...definition.style, ...options.style };
    this.size = options.size || definition.size || { width: 1, height: 1 };
    this.position = options.position || { top: 0, left: 0 };
    this.storageHash = options.storageHash || this.generateStorageHash();
  }

  public setTitle(title: string): void {
    this.title = title;
  }

  public serialize(): any {
    return {
      title: this.title,
      name: this.name,
      attrs: this.attrs,
      dataModelOptions: this.dataModelOptions,
      style: this.style,
      size: this.size,
      position: this.position,
      storageHash: this.storageHash
    };
  }

  public static deserialize(definition: WidgetDefinition, serialized: any): WidgetModel {
    return new WidgetModel(definition, serialized);
  }

  private generateStorageHash(): string {
    return Math.random().toString(36).substring(2, 15) + 
           Math.random().toString(36).substring(2, 15);
  }
}
