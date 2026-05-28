/**
 * ResetButton
 * Small reset icon shown next to a control label.
 * Only visible when value differs from default.
 *
 * Props:
 *   value       — current value
 *   defaultValue — the default to reset to
 *   onReset     — () => void  called when clicked
 *   label       — optional tooltip label
 */

import { __ } from '@wordpress/i18n';
import { Button } from '@wordpress/components';

export default function ResetButton({ value, defaultValue, onReset, label }) {
    const isDirty = value !== defaultValue
        && value !== undefined
        && value !== null
        && value !== '';

    if (!isDirty) return null;

    return (
        <Button
            icon="image-rotate"
            label={ label || __('Reset to default', 'acv-bc-manager') }
            isSmall
            onClick={ onReset }
            style={{
                minWidth:  'unset',
                padding:   '0 4px',
                height:    20,
                color:     '#757575',
                marginLeft: 4,
            }}
        />
    );
}