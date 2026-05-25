/**
 * Webpack config — Arcanov WP Enhancer root build
 *
 * Usage:
 *   webpack --env entry=./src/js/admin.js --env output=core-admin
 *   webpack --env entry=./modules/constructor/assets/js/admin.js --env output=constructor-admin
 */

const path              = require( 'path' );
const MiniCssExtract    = require( 'mini-css-extract-plugin' );

module.exports = ( env ) => {
    const entryFile  = env?.entry  ?? './src/js/admin.js';
    const outputName = env?.output ?? 'core-admin';

    return {
        mode: 'production',

        entry: entryFile,

        output: {
            path:     path.resolve( __dirname, 'build' ),
            filename: `${ outputName }.js`,
        },

        module: {
            rules: [
                // Babel — transpile modern JS
                {
                    test:    /\.js$/,
                    exclude: /node_modules/,
                    use:     {
                        loader:  'babel-loader',
                        options: {
                            presets: [
                                [ '@babel/preset-env', { targets: 'last 2 versions, > 0.5%, not dead' } ],
                            ],
                        },
                    },
                },
                // SCSS → CSS
                {
                    test: /\.scss$/,
                    use:  [
                        MiniCssExtract.loader,
                        'css-loader',
                        'sass-loader',
                    ],
                },
            ],
        },

        plugins: [
            new MiniCssExtract( { filename: `${ outputName }.css` } ),
        ],

        // Import SCSS from the matching module's assets/scss/ automatically
        // by adding the entry file's directory to resolve paths
        resolve: {
            extensions: [ '.js', '.scss' ],
        },
    };
};
