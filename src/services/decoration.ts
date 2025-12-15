import * as vscode from 'vscode';

/**
 * Manages VS Code text decorations for Tailwind tokens (prefixes and base classes)
 * Handles creation, updating, and cleanup of decorations
 */
export class DecorationService {
  private decorationTypes = new Map<string, vscode.TextEditorDecorationType>();

  /**
   * Cleans up all existing decorations
   * Should be called when changing themes or closing files
   */
  clearDecorations() {
    this.decorationTypes.forEach((type) => type.dispose());
    this.decorationTypes.clear();
  }

  /**
   * Gets or creates a decoration type for a token
   * @param token The Tailwind token (prefix or base class) to create decoration for
   * @param config The styling configuration for the token
   * @returns TextEditorDecorationType for the token
   */
  getDecorationForToken(token: string, config: ClassConfig): vscode.TextEditorDecorationType {
    if (!this.decorationTypes.has(token)) {
      const decorationOptions: vscode.DecorationRenderOptions = {
        color: config.color,
        fontWeight: config.fontWeight,
      };

      const getIconOptions = (color?: string) => {
        if (!config.icon) { return undefined; }

        const baseColor = config.iconColor || color || '';
        // Apply 60% opacity to the icon for better UI as requested
        const transparentColor = applyOpacity(baseColor, 0.6);

        return {
          contentText: config.icon,
          margin: '0 4px 0 0',
          color: transparentColor,
          fontWeight: config.fontWeight,
        };
      };

      if (config.icon) {
        decorationOptions.before = getIconOptions(config.color);
      }

      if (config.lightColor) {
        decorationOptions.light = {
          color: config.lightColor,
          before: getIconOptions(config.lightColor),
        };
      }

      if (config.darkColor) {
        decorationOptions.dark = {
          color: config.darkColor,
          before: getIconOptions(config.darkColor),
        };
      }

      this.decorationTypes.set(
        token,
        vscode.window.createTextEditorDecorationType(decorationOptions)
      );
    }
    return this.decorationTypes.get(token)!;
  }


  /**
   * Updates decorations in the editor based on found token ranges
   * @param editor The VS Code text editor to update
   * @param tokenRangeMap Map of token to their ranges and configs in the document
   */
  updateDecorations(
    editor: vscode.TextEditor,
    tokenRangeMap: Map<string, { ranges: vscode.Range[]; config: ClassConfig }>
  ) {
    if (!editor) {
      return;
    }

    // Clear existing decorations
    this.decorationTypes.forEach((type) => editor.setDecorations(type, []));

    // Apply new decorations using the config from the tokenizer
    tokenRangeMap.forEach((rangeData, token) => {
      const { ranges, config } = rangeData;
      // console.log('[updateDecorations] token:', token, 'config:', config, 'ranges:', ranges); // Keep for debugging
      if (config && config.enabled !== false) {
        const decorationType = this.getDecorationForToken(token, config);
        editor.setDecorations(decorationType, ranges);
      }
    });
  }
}


/**
 * Helper to apply opacity to a color string
 * Supports Hex and RGB/RGBA
 */
function applyOpacity(color: string, opacity: number): string {
  if (!color) return color;

  // Handle Hex
  if (color.startsWith('#')) {
    let hex = color.slice(1);
    // Short hex #RGB -> #RRGGBB
    if (hex.length === 3) {
      hex = hex.split('').map(c => c + c).join('');
    }

    if (hex.length === 6) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      return `rgba(${r}, ${g}, ${b}, ${opacity})`;
    }
  }

  // Handle RGB/RGBA
  if (color.startsWith('rgb')) {
    // Extract r, g, b
    const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (match) {
      return `rgba(${match[1]}, ${match[2]}, ${match[3]}, ${opacity})`;
    }
  }

  // Fallback for color names or unknown formats
  return color;
}
