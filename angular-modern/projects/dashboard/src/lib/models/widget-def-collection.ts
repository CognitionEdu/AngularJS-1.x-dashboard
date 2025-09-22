import { WidgetDefinition } from './widget-model';

export class WidgetDefCollection extends Array<WidgetDefinition> {
  private nameToDefMap: Map<string, WidgetDefinition> = new Map();

  constructor(widgetDefs: WidgetDefinition[] = []) {
    super();
    this.addDefinitions(widgetDefs);
  }

  public addDefinitions(widgetDefs: WidgetDefinition[]): void {
    if (!widgetDefs || !Array.isArray(widgetDefs)) {
      return;
    }
    for (const widgetDef of widgetDefs) {
      this.addDefinition(widgetDef);
    }
  }

  public addDefinition(widgetDef: WidgetDefinition): void {
    const convertedDef = this.convertWidgetDef(widgetDef);
    this.push(convertedDef);
    this.nameToDefMap.set(convertedDef.name, convertedDef);
  }

  public getByName(name: string): WidgetDefinition | undefined {
    return this.nameToDefMap.get(name);
  }

  private convertWidgetDef(widgetDef: WidgetDefinition): WidgetDefinition {
    const converted = { ...widgetDef };
    
    if (!converted.size) {
      converted.size = { width: 1, height: 1 };
    }
    
    if (!converted.minSize) {
      converted.minSize = { width: 1, height: 1 };
    }
    
    if (converted.resizable === undefined) {
      converted.resizable = true;
    }
    
    return converted;
  }
}
