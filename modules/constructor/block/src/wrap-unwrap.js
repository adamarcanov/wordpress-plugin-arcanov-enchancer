/**
 * Wrap/Unwrap functionality + Sync Pattern ID Management
 * Complete version with fixed REST API communication
 */

import { createElement, Fragment } from '@wordpress/element';
import { BlockControls } from '@wordpress/block-editor';
import { ToolbarGroup, ToolbarButton } from '@wordpress/components';
import { cloneBlock, createBlock } from '@wordpress/blocks';
import { select, dispatch, useSelect, subscribe } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import { createHigherOrderComponent } from '@wordpress/compose';
import { addFilter } from '@wordpress/hooks';

import icons from './icons';
import metadata from './block.json';

// ============================================================================
// ID MANAGEMENT FUNCTIONS
// ============================================================================

function getAllConstructorIds() {
    try {
        const blockEditorSelect = select('core/block-editor');
        if (!blockEditorSelect || !blockEditorSelect.getBlocks) {
            return [];
        }
        
        const allBlocks = blockEditorSelect.getBlocks();
        const constructorIds = [];
        
        function extractIds(blocks) {
            if (!Array.isArray(blocks)) return;
            
            blocks.forEach(block => {
                if (block && block.name === 'arcanov/constructor' && block.attributes && block.attributes.blockId) {
                    constructorIds.push(block.attributes.blockId);
                }
                if (block.innerBlocks && block.innerBlocks.length > 0) {
                    extractIds(block.innerBlocks);
                }
            });
        }
        
        extractIds(allBlocks);
        return constructorIds;
    } catch (error) {
        console.warn('getAllConstructorIds error:', error);
        return [];
    }
}

function getContextInfo() {
    try {
        const editorSelect = select('core/editor');
        
        if (!editorSelect) {
            return {
                id: 'global',
                type: 'editor',
                postType: 'unknown'
            };
        }
        
        const { getCurrentPostId, getCurrentPostType } = editorSelect;
        
        if (!getCurrentPostId || !getCurrentPostType) {
            return {
                id: 'global',
                type: 'editor',
                postType: 'unknown'
            };
        }
        
        const postId = getCurrentPostId();
        const postType = getCurrentPostType();
        
        let contextType = 'post';
        if (postType === 'wp_block') {
            contextType = 'pattern';
        } else if (postType === 'wp_template' || postType === 'wp_template_part') {
            contextType = 'template';
        }
        
        return {
            id: postId || 'global',
            type: contextType,
            postType: postType
        };
    } catch (error) {
        console.warn('getContextInfo error:', error);
        return {
            id: 'global',
            type: 'unknown',
            postType: 'unknown'
        };
    }
}

function generateUniquePostId(customContextId = null) {
    const contextId = customContextId || getContextInfo().id;
    const sanitizedContextId = String(contextId).replace(/[^a-z0-9-]+/gi, '-');
    const idPrefix = `cnstr-${sanitizedContextId}-`;

    const allIds = getAllConstructorIds();
    const numbersInCurrentContext = allIds
        .filter(id => id.startsWith(idPrefix))
        .map(id => {
            const match = id.match(new RegExp(`^${idPrefix}(\\d+)$`));
            return match ? parseInt(match[1], 10) : -1;
        })
        .filter(num => num >= 0);

    let nextNumber = 0;
    if (numbersInCurrentContext.length > 0) {
        nextNumber = Math.max(...numbersInCurrentContext) + 1;
    }

    return `${idPrefix}${nextNumber}`;
}

function isDuplicateId(blockId, currentClientId) {
    try {
        const { getBlocks } = select('core/block-editor');
        if (!getBlocks) return false;
        
        const allBlocks = getBlocks();
        let count = 0;
        
        function checkBlocks(blocks) {
            if (!Array.isArray(blocks)) return;
            
            blocks.forEach(block => {
                if (block && block.name === 'arcanov/constructor' && 
                    block.attributes && block.attributes.blockId === blockId &&
                    block.clientId !== currentClientId) {
                    count++;
                }
                if (block.innerBlocks && block.innerBlocks.length > 0) {
                    checkBlocks(block.innerBlocks);
                }
            });
        }
        
        checkBlocks(allBlocks);
        return count > 0;
    } catch (error) {
        console.warn('isDuplicateId error:', error);
        return false;
    }
}

function extractContextFromBlockId(blockId) {
    if (!blockId || !blockId.startsWith('cnstr-')) return null;
    const match = blockId.match(/^cnstr-([^-]+)-/);
    return match ? match[1] : null;
}

// ============================================================================
// SYNC PATTERN ID UPDATE FUNCTION
// ============================================================================

function updateConstructorBlockIds(blocks, newContextId, recursive = true) {
    try {
        const { updateBlockAttributes } = wp.data.dispatch('core/block-editor');
        const { getBlock } = wp.data.select('core/block-editor');
        
        const blockEditorDispatch = updateBlockAttributes ? null : dispatch('core/block-editor');
        const blockEditorSelect = getBlock ? null : select('core/block-editor');
        
        if (!updateBlockAttributes && (!blockEditorDispatch || !blockEditorSelect)) {
            console.warn('Block editor not available');
            return 0;
        }
        
        const finalUpdateAttributes = updateBlockAttributes || blockEditorDispatch?.updateBlockAttributes;
        const finalGetBlock = getBlock || blockEditorSelect?.getBlock;
        
        if (!finalUpdateAttributes || !finalGetBlock) {
            return 0;
        }
        
        const sanitizedContextId = String(newContextId).replace(/[^a-z0-9-]+/gi, '-');
        const idPrefix = `cnstr-${sanitizedContextId}-`;
        
        const allIds = getAllConstructorIds();
        const existingNumbers = allIds
            .filter(id => id.startsWith(idPrefix))
            .map(id => {
                const match = id.match(new RegExp(`^${idPrefix}(\\d+)$`));
                return match ? parseInt(match[1], 10) : -1;
            })
            .filter(num => num >= 0);
        
        let nextNumber = existingNumbers.length > 0 ? Math.max(...existingNumbers) + 1 : 0;
        const updates = [];
        
        function processBlocks(blockList) {
            if (!Array.isArray(blockList)) return;
            
            blockList.forEach(block => {
                if (!block || !block.name || !block.attributes || !block.clientId) {
                    return;
                }
                
                if (block.name === 'arcanov/constructor') {
                    const oldId = block.attributes.blockId;
                    
                    if (!oldId) {
                        console.warn(`Constructor block ${block.clientId} has no blockId, skipping`);
                        return;
                    }
                    
                    const oldContext = extractContextFromBlockId(oldId);
                    
                    if (oldContext !== sanitizedContextId) {
                        const newId = `${idPrefix}${nextNumber}`;
                        
                        updates.push({
                            clientId: block.clientId,
                            oldId: oldId,
                            newId: newId
                        });
                        
                        nextNumber++;
                    }
                }
                
                if (recursive && block.innerBlocks && Array.isArray(block.innerBlocks) && block.innerBlocks.length > 0) {
                    processBlocks(block.innerBlocks);
                }
            });
        }
        
        processBlocks(blocks);
        
        if (updates.length > 0) {
            // console.log(`Updating ${updates.length} Constructor IDs to context: ${newContextId}`);
            
            let successCount = 0;
            let failCount = 0;
            
            updates.forEach(update => {
                try {
                    const block = finalGetBlock(update.clientId);
                    
                    if (!block) {
                        console.warn(`Block ${update.clientId} not found, skipping`);
                        failCount++;
                        return;
                    }
                    
                    if (block.name !== 'arcanov/constructor') {
                        console.warn(`Block ${update.clientId} is not a Constructor block, skipping`);
                        failCount++;
                        return;
                    }
                    
                    finalUpdateAttributes(update.clientId, { 
                        blockId: update.newId 
                    });
                    
                    // console.log(`  ${update.oldId} -> ${update.newId}`);
                    successCount++;
                    
                } catch (error) {
                    console.error(`Error updating ${update.clientId}:`, error.message);
                    failCount++;
                }
            });
            
            // console.log(`Updated ${successCount}/${updates.length} Constructor IDs (${failCount} failed)`);
            
            setTimeout(() => {
                let verifiedCount = 0;
                updates.forEach(update => {
                    try {
                        const block = finalGetBlock(update.clientId);
                        if (block && block.attributes && block.attributes.blockId === update.newId) {
                            verifiedCount++;
                        } else if (block) {
                            console.error(`VERIFY FAILED: ${update.clientId} - Expected: ${update.newId}, Got: ${block.attributes.blockId}`);
                        }
                    } catch (error) {
                        console.error(`VERIFY ERROR: ${update.clientId}`, error.message);
                    }
                });
                
                if (verifiedCount === successCount) {
                    // console.log(`VERIFICATION: All ${verifiedCount} IDs confirmed updated`);
                } else {
                    console.error(`VERIFICATION: Only ${verifiedCount}/${successCount} IDs confirmed`);
                }
            }, 200);
            
            if (successCount > 0) {
                const { createNotice } = wp.data.dispatch('core/notices');
                if (createNotice) {
                    createNotice(
                        'info',
                        `Updated ${successCount} Constructor ID${successCount > 1 ? 's' : ''}. Save to apply changes!`,
                        {
                            type: 'snackbar',
                            isDismissible: true
                        }
                    );
                }
            }
        }
        
        return updates.length;
        
    } catch (error) {
        console.error('updateConstructorBlockIds error:', error);
        return 0;
    }
}

// ============================================================================
// SYNC PATTERN MONITORING
// ============================================================================

function initializeSyncPatternMonitoring() {
    let previousContext = null;
    let isProcessing = false;
    let blockCount = 0;
    
    const unsubscribe = subscribe(() => {
        if (isProcessing) return;
        
        try {
            const currentContext = getContextInfo();
            const blockEditorSelect = select('core/block-editor');
            
            if (!blockEditorSelect || !blockEditorSelect.getBlocks) return;
            
            const currentBlocks = blockEditorSelect.getBlocks();
            
            if (!Array.isArray(currentBlocks)) return;
            
            const currentBlockCount = currentBlocks.length;
            
            const contextChanged = previousContext && 
                (previousContext.id !== currentContext.id || previousContext.type !== currentContext.type);
            
            const blockCountChanged = blockCount !== currentBlockCount;
            
            if (contextChanged) {
                isProcessing = true;
                
                // console.log(`Context: ${previousContext.type}(${previousContext.id}) -> ${currentContext.type}(${currentContext.id})`);
                
                setTimeout(() => {
                    try {
                        const freshBlocks = blockEditorSelect.getBlocks();
                        if (Array.isArray(freshBlocks)) {
                            updateConstructorBlockIds(freshBlocks, currentContext.id);
                        }
                    } catch (error) {
                        console.error('Error updating IDs after context change:', error);
                    } finally {
                        isProcessing = false;
                    }
                }, 300);
            }
            else if (blockCountChanged && previousContext) {
                const hasConstructorBlocks = currentBlocks.some(block => 
                    block && block.name === 'arcanov/constructor'
                );
                
                if (!hasConstructorBlocks) {
                    previousContext = { ...currentContext };
                    blockCount = currentBlockCount;
                    return;
                }
                
                const needsUpdate = currentBlocks.some(block => {
                    if (block && block.name === 'arcanov/constructor' && block.attributes && block.attributes.blockId) {
                        const blockContext = extractContextFromBlockId(block.attributes.blockId);
                        const currentSanitized = String(currentContext.id).replace(/[^a-z0-9-]+/gi, '-');
                        return blockContext !== currentSanitized;
                    }
                    return false;
                });
                
                if (needsUpdate) {
                    isProcessing = true;
                    console.log(`Block count changed (${blockCount} -> ${currentBlockCount}), checking IDs...`);
                    
                    setTimeout(() => {
                        try {
                            const freshBlocks = blockEditorSelect.getBlocks();
                            if (Array.isArray(freshBlocks)) {
                                updateConstructorBlockIds(freshBlocks, currentContext.id);
                            }
                        } catch (error) {
                            console.error('Error updating IDs after block count change:', error);
                        } finally {
                            isProcessing = false;
                        }
                    }, 500);
                }
            }
            
            previousContext = { ...currentContext };
            blockCount = currentBlockCount;
            
        } catch (error) {
            console.error('Error in sync pattern monitoring:', error);
            isProcessing = false;
        }
    });
    
    // console.log('Sync Pattern Monitoring initialized');
    
    return unsubscribe;
}

// ============================================================================
// WRAP/UNWRAP FUNCTIONS
// ============================================================================

const wrapInConstructor = (clientIds) => {
    try {
        const { getBlocksByClientId } = select('core/block-editor');
        const { replaceBlocks } = dispatch('core/block-editor');
        
        if (!getBlocksByClientId || !replaceBlocks) return;
        
        const originalBlocks = getBlocksByClientId(clientIds);
        
        if (!originalBlocks || originalBlocks.length === 0) return;
        
        const clonedInnerBlocks = originalBlocks.map(block => cloneBlock(block));
        const uniqueId = generateUniquePostId();
        
        const constructorBlock = createBlock(
            metadata.name,
            {
                blockId: uniqueId,
                position: 'relative',
                display: 'block'
            },
            clonedInnerBlocks
        );
        
        replaceBlocks(clientIds, [constructorBlock]);
        
        console.log(`Wrapped ${clientIds.length} block(s) with ID: ${uniqueId}`);
        
    } catch (error) {
        console.error('Constructor wrap error:', error);
    }
};

const unwrapFromConstructor = (clientId) => {
    try {
        const { getBlock } = select('core/block-editor');
        const { replaceBlocks } = dispatch('core/block-editor');
        
        if (!getBlock || !replaceBlocks) return;
        
        const constructorBlock = getBlock(clientId);
        
        if (!constructorBlock || constructorBlock.name !== metadata.name) {
            console.warn('Selected block is not a Constructor block');
            return;
        }
        
        const innerBlocks = constructorBlock.innerBlocks || [];
        
        if (innerBlocks.length === 0) {
            console.warn('Constructor block has no inner blocks to unwrap');
            return;
        }
        
        const clonedInnerBlocks = innerBlocks.map(block => cloneBlock(block));
        replaceBlocks([clientId], clonedInnerBlocks);
        
        console.log(`Unwrapped Constructor (${innerBlocks.length} blocks released)`);
        
    } catch (error) {
        console.error('Unwrap error:', error);
    }
};

// ============================================================================
// TOOLBAR BUTTONS (HOC)
// ============================================================================

const withConstructorButtons = createHigherOrderComponent((BlockEdit) => {
    return (props) => {
        const { name, isSelected, clientId } = props;
        
        const selectedBlockClientIds = useSelect((select) => {
            try {
                const blockEditor = select('core/block-editor');
                if (blockEditor && blockEditor.getSelectedBlockClientIds) {
                    return blockEditor.getSelectedBlockClientIds();
                }
            } catch (error) {
                // Silent fail
            }
            return [];
        }, []);
        
        const isConstructorBlock = name === metadata.name;
        const isMultiSelection = selectedBlockClientIds.length > 1;
        const isFirstInSelection = isMultiSelection && selectedBlockClientIds[0] === clientId;
        
        const shouldShowWrapButton = isSelected && (!isMultiSelection || isFirstInSelection);
        const shouldShowUnwrapButton = isConstructorBlock && isSelected && !isMultiSelection;
        
        return (
            <>
                <BlockEdit {...props} />
                
                {shouldShowWrapButton && (
                    <BlockControls group="parent">
                        <ToolbarGroup>
                            <ToolbarButton
                                icon={icons.wrap}
                                title={__('Wrap in Constructor')}
                                onClick={() => {
                                    wrapInConstructor(selectedBlockClientIds.length > 0 ?
                                        selectedBlockClientIds : [clientId]);
                                }}
                                className="constructor-wrap-button"
                            />
                        </ToolbarGroup>
                    </BlockControls>
                )}
                
                {shouldShowUnwrapButton && (
                    <BlockControls group="parent">
                        <ToolbarGroup>
                            <ToolbarButton
                                icon={icons.unwrap}
                                title={__('Unwrap Constructor')}
                                onClick={() => {
                                    unwrapFromConstructor(clientId);
                                }}
                                className="constructor-unwrap-button"
                            />
                        </ToolbarGroup>
                    </BlockControls>
                )}
            </>
        );
    };
}, 'withConstructorButtons');

// ============================================================================
// REST API COMMUNICATION
// ============================================================================

async function updatePatternViaRestAPI(patternId, oldIds) {
    try {
        console.log(wp.ajax?.settings?.nonce, wpApiSettings?.nonce, document.querySelector('meta[name="wp-rest-nonce"]')?.content)

        let nonce = wp.ajax?.settings?.nonce 
                   || wpApiSettings?.nonce 
                   || document.querySelector('meta[name="wp-rest-nonce"]')?.content;
        
        if (!nonce) {
            throw new Error('No nonce available for REST API');
        }
        
        console.log(`Calling REST API to update pattern ${patternId}...`);
        
        const response = await fetch('/wp-json/arcanov-constructor/v1/update-pattern-ids', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-WP-Nonce': nonce
            },
            credentials: 'same-origin',
            body: JSON.stringify({
                pattern_id: patternId,
                old_ids: oldIds
            })
        });
        
        if (!response.ok) {
            throw new Error(`REST API failed: ${response.status} ${response.statusText}`);
        }
        
        const result = await response.json();
        
        if (result.success) {
            console.log(`REST API SUCCESS: ${result.message}`);
            
            const { createNotice } = wp.data.dispatch('core/notices');
            if (createNotice) {
                createNotice(
                    'success',
                    `Pattern created with ${result.updated_count} Constructor ID${result.updated_count > 1 ? 's' : ''} updated!`,
                    {
                        type: 'snackbar',
                        isDismissible: true
                    }
                );
            }
            
            return result;
        } else {
            throw new Error(result.message || 'Unknown API error');
        }
        
    } catch (error) {
        console.error('REST API Error:', error);
        
        const { createNotice } = wp.data.dispatch('core/notices');
        if (createNotice) {
            createNotice(
                'error',
                `Failed to update pattern Constructor IDs: ${error.message}`,
                {
                    type: 'snackbar',
                    isDismissible: true
                }
            );
        }
        
        throw error;
    }
}

// ============================================================================
// INITIALIZATION
// ============================================================================

export function initializeWrapUnwrap() {
    addFilter(
        'editor.BlockEdit',
        'arcanov/constructor-buttons',
        withConstructorButtons,
        20
    );
    
    initializeSyncPatternMonitoring();
    
    // Hook 1: replaceBlocks (for pattern detach detection)
    try {
        const originalReplaceBlocks = wp.data.dispatch('core/block-editor').replaceBlocks;
        
        if (originalReplaceBlocks) {
            wp.data.dispatch('core/block-editor').replaceBlocks = function(...args) {
                const result = originalReplaceBlocks.apply(this, args);
                
                setTimeout(() => {
                    try {
                        const context = getContextInfo();
                        const blocks = wp.data.select('core/block-editor').getBlocks();
                        
                        if (!blocks || !Array.isArray(blocks)) return;
                        
                        const sanitizedContext = String(context.id).replace(/[^a-z0-9-]+/gi, '-');
                        
                        let needsUpdate = false;
                        
                        function checkNeedsUpdate(blockList) {
                            if (!Array.isArray(blockList)) return;
                            
                            blockList.forEach(block => {
                                if (block && block.name === 'arcanov/constructor' && block.attributes && block.attributes.blockId) {
                                    const blockContext = extractContextFromBlockId(block.attributes.blockId);
                                    if (blockContext && blockContext !== sanitizedContext) {
                                        needsUpdate = true;
                                    }
                                }
                                if (block && block.innerBlocks && block.innerBlocks.length > 0) {
                                    checkNeedsUpdate(block.innerBlocks);
                                }
                            });
                        }
                        
                        checkNeedsUpdate(blocks);
                        
                        if (needsUpdate) {
                            console.log('replaceBlocks detected - updating Constructor IDs');
                            updateConstructorBlockIds(blocks, context.id);
                        }
                    } catch (error) {
                        console.error('replaceBlocks hook error:', error);
                    }
                }, 100);
                
                return result;
            };
            
            // console.log('replaceBlocks hook installed');
        }
    } catch (error) {
        console.warn('Could not hook replaceBlocks:', error);
    }
    
    // Hook 2: saveEntityRecord (for pattern creation)
    try {
        const coreDispatch = dispatch('core');
        if (coreDispatch && coreDispatch.saveEntityRecord) {
            const originalSaveEntityRecord = coreDispatch.saveEntityRecord;
            
            coreDispatch.saveEntityRecord = async function(kind, name, record, options) {
                const isNewPattern = kind === 'postType' && 
                                     name === 'wp_block' && 
                                     record && 
                                     record.content && 
                                     !record.id;
                
                let pendingConstructorBlocks = [];
                
                if (isNewPattern) {
                    console.log('Pattern creation detected');
                    
                    const blockEditorSelect = select('core/block-editor');
                    if (blockEditorSelect && blockEditorSelect.getBlocks) {
                        const currentBlocks = blockEditorSelect.getBlocks();
                        
                        function collectConstructors(blocks) {
                            if (!Array.isArray(blocks)) return;
                            
                            blocks.forEach(block => {
                                if (block && block.name === 'arcanov/constructor' && block.attributes && block.attributes.blockId) {
                                    pendingConstructorBlocks.push({
                                        oldId: block.attributes.blockId,
                                        clientId: block.clientId
                                    });
                                }
                                if (block && block.innerBlocks && block.innerBlocks.length > 0) {
                                    collectConstructors(block.innerBlocks);
                                }
                            });
                        }
                        
                        collectConstructors(currentBlocks);
                        
                        console.log(`Found ${pendingConstructorBlocks.length} Constructor blocks for new pattern`);
                    }
                }
                
                const result = await originalSaveEntityRecord.apply(this, arguments);
                
                if (isNewPattern && result && pendingConstructorBlocks.length > 0) {
                    const patternId = result.id || result;
                    
                    console.log(`Pattern ${patternId} created, updating IDs...`);
                    
                    setTimeout(async () => {
                        try {
                            const oldIds = pendingConstructorBlocks.map(block => block.oldId);
                            await updatePatternViaRestAPI(patternId, oldIds);
                        } catch (error) {
                            console.error('Failed to update pattern IDs:', error);
                        }
                    }, 1000);
                }
                
                return result;
            };
            
            console.log('saveEntityRecord hook installed');
        }
    } catch (error) {
        console.warn('Could not hook saveEntityRecord:', error);
    }
    
    const styleElement = document.createElement('style');
    styleElement.textContent = `
        .block-editor-block-toolbar .components-toolbar-group [title="Wrap in Constructor"] {
            background-color: #007cba !important;
            color: white !important;
        }
        
        .block-editor-block-toolbar .components-toolbar-group [title="Wrap in Constructor"]:hover {
            background-color: #005a87 !important;
        }
        
        .block-editor-block-toolbar .components-toolbar-group [title="Unwrap Constructor"] {
            background-color: #dc3545 !important;
            color: white !important;
        }
        
        .block-editor-block-toolbar .components-toolbar-group [title="Unwrap Constructor"]:hover {
            background-color: #c82333 !important;
        }
    `;
    document.head.appendChild(styleElement);
    
    // console.log('Constructor: Wrap/Unwrap + Sync Pattern Management initialized');
}

// ============================================================================
// EXPORTS
// ============================================================================

export {
    generateUniquePostId,
    getAllConstructorIds,
    isDuplicateId,
    getContextInfo,
    extractContextFromBlockId,
    updateConstructorBlockIds,
    wrapInConstructor,
    unwrapFromConstructor
};