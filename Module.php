<?php
/**
 * This code is licensed under AGPLv3 license or Afterlogic Software License
 * if commercial version of the product was purchased.
 * For full statements of the licenses see LICENSE-AFTERLOGIC and LICENSE-AGPL3 files.
 */

namespace Aurora\Modules\CoreWebclient;

use Aurora\Api;
use Aurora\System\Application;
use Aurora\Modules\Core\Module as Core;
use Aurora\System\Facades\Route;

/**
 * System module that provides Web application core functionality and UI framework.
 *
 * @license https://www.gnu.org/licenses/agpl-3.0.html AGPL-3.0
 * @license https://afterlogic.com/products/common-licensing Afterlogic Software License
 * @copyright Copyright (c) 2023, Afterlogic Corp.
 *
 * @property Settings $oModuleSettings
 *
 * @package Modules
 */
class Module extends \Aurora\System\Module\AbstractWebclientModule
{
    /**
     * @return Module
     */
    public static function getInstance()
    {
        return parent::getInstance();
    }

    /**
     * @return Settings
     */
    public function getModuleSettings()
    {
        return $this->oModuleSettings;
    }

    /***** private functions *****/
    /**
     * Initializes CoreWebclient Module.
     *
     * @ignore
     */
    public function init()
    {
        Route::add(
            $this,
            [
                'default' => 'EntryDefault',
                'error' => 'EntryDefault',
                'debugmode' => 'EntryDefault',
                'xdebug_session_start' => 'EntryDefault',
                'install' => 'EntryCompatibility',
                'sso' => 'EntrySso',
                'postlogin' => 'EntryPostlogin',
            ]
        );

        $this->subscribeEvent('Core::UpdateSettings::after', array($this, 'onAfterUpdateSettings'));
        $this->subscribeEvent('System::RunEntry::after', array($this, 'onAfterRunEntry'));

        $this->denyMethodsCallByWebApi([
            'SetHtmlOutputHeaders',
            'RenderVueDesktop',
        ]);
    }

    /**
     *
     * @param array $aSystemList
     * @return array
     */
    private function getLanguageList($aSystemList)
    {
        $aResultList = [];
        $aLanguageNames = $this->oModuleSettings->LanguageNames;
        foreach ($aSystemList as $sLanguage) {
            if (isset($aLanguageNames[$sLanguage])) {
                $aResultList[] = [
                    'name' => json_decode('"' . $aLanguageNames[$sLanguage] . '"'),
                    'value' => $sLanguage
                ];
            } else {
                $aResultList[] = [
                    'name' => $sLanguage,
                    'value' => $sLanguage
                ];
            }
        }
        return $aResultList;
    }
    /***** private functions *****/

    /***** public functions *****/
    /**
     *
     * @return array
     */
    public function GetSettings()
    {
        \Aurora\System\Api::checkUserRoleIsAtLeast(\Aurora\System\Enums\UserRole::Anonymous);

        $oUser = \Aurora\System\Api::getAuthenticatedUser();
        $oIntegrator = Core::getInstance()->getIntegratorManager();

        return array(
            'AllowChangeSettings' => $this->oModuleSettings->AllowChangeSettings,
            'AllowClientDebug' => $this->oModuleSettings->AllowClientDebug,
            'AllowDesktopNotifications' => $oUser && null !== $oUser->getExtendedProp(self::GetName() . '::AllowDesktopNotifications') ? $oUser->getExtendedProp(self::GetName() . '::AllowDesktopNotifications') : $this->oModuleSettings->AllowDesktopNotifications,
            'AllowMobile' => $this->isMobileWebclientAvailable(),
            'AllowPrefetch' => $this->oModuleSettings->AllowPrefetch,
            'AttachmentSizeLimit' => $this->oModuleSettings->AttachmentSizeLimit,
            'AutoRefreshIntervalMinutes' => $oUser && null !== $oUser->getExtendedProp(self::GetName() . '::AutoRefreshIntervalMinutes') ? $oUser->getExtendedProp(self::GetName() . '::AutoRefreshIntervalMinutes') : $this->oModuleSettings->AutoRefreshIntervalMinutes,
            'CustomLogoutUrl' => $this->oModuleSettings->CustomLogoutUrl,
            'DefaultAnonymScreenHash' => $this->oModuleSettings->DefaultAnonymScreenHash,
            'DefaultUserScreenHash' => $this->oModuleSettings->DefaultUserScreenHash,
            'DesktopClient' => $this->getDesktopClient($oUser),
            'DesktopClientPreference' => $this->getDesktopClientPreference($oUser),
            'ShowUISwitcher' => $this->oModuleSettings->ShowUISwitcher,
            'GoogleAnalyticsAccount' => $this->oModuleSettings->GoogleAnalyticsAccount,
            'HeaderModulesOrder' => $this->oModuleSettings->HeaderModulesOrder,
            'IsDemo' => $this->oModuleSettings->IsDemo,
            'IsMobile' => $oIntegrator->isMobile(),
            'HasLayoutPreference' => $oIntegrator->getMobilePreference() !== null,
            'LanguageListWithNames' => $this->getLanguageList($oIntegrator->getLanguageList()),
            'MultipleFilesUploadLimit' => $this->oModuleSettings->MultipleFilesUploadLimit,
            'ShowQuotaBar' => $this->oModuleSettings->ShowQuotaBar,
            'ShowQuotaBarTextAsTooltip' => $this->oModuleSettings->ShowQuotaBarTextAsTooltip,
            'QuotaWarningPerc' => $this->oModuleSettings->QuotaWarningPerc,
            'Theme' => $oUser && null !== $oUser->getExtendedProp(self::GetName() . '::Theme') ? $oUser->getExtendedProp(self::GetName() . '::Theme') : $this->oModuleSettings->Theme,
            'ThemeList' => $this->oModuleSettings->ThemeList,
            'HideLogout' => $this->oModuleSettings->HideLogout,
            'BaseUrl' => Application::getBaseUrl(),
        );
    }

    /**
     *
     * @param array $Args
     * @param mixed $Result
     */
    public function onAfterUpdateSettings($Args, &$Result)
    {
        \Aurora\System\Api::checkUserRoleIsAtLeast(\Aurora\System\Enums\UserRole::NormalUser);

        $oUser = \Aurora\System\Api::getAuthenticatedUser();
        if ($oUser && $oUser->isNormalOrTenant()) {
            if (isset($Args['AllowDesktopNotifications'])) {
                $oUser->setExtendedProp(self::GetName() . '::AllowDesktopNotifications', $Args['AllowDesktopNotifications']);
            }
            if (isset($Args['AutoRefreshIntervalMinutes'])) {
                $oUser->setExtendedProp(self::GetName() . '::AutoRefreshIntervalMinutes', $Args['AutoRefreshIntervalMinutes']);
            }
            if (isset($Args['Theme'])) {
                $oUser->setExtendedProp(self::GetName() . '::Theme', $Args['Theme']);
            }

            $bUpdateDesktopClient = $Result && isset($Args['DesktopClientPreference']);
            if ($bUpdateDesktopClient) {
                $this->setDesktopClientPreference($oUser, $Args['DesktopClientPreference']);
            }
            $bSaved = Core::Decorator()->UpdateUserObject($oUser);
            if ($bUpdateDesktopClient) {
                $Result = $bSaved;
            }
        }

        if ($oUser && $oUser->Role === \Aurora\System\Enums\UserRole::SuperAdmin) {
            if (isset($Args['Theme'])) {
                $this->setConfig('Theme', $Args['Theme']);
            }
            $Result = $this->saveModuleConfig();
        }
    }

    public function GetTemplates()
    {
        \Aurora\System\Api::checkUserRoleIsAtLeast(\Aurora\System\Enums\UserRole::Anonymous);

        $oIntegrator = Core::getInstance()->getIntegratorManager();
        return $oIntegrator->compileTemplates();
    }

    public function GetTranslation()
    {
        \Aurora\System\Api::checkUserRoleIsAtLeast(\Aurora\System\Enums\UserRole::Anonymous);

        $oIntegrator = Core::getInstance()->getIntegratorManager();
        list($sLanguage, $sTheme) = $oIntegrator->getThemeAndLanguage();

        return $oIntegrator->getLanguage($sLanguage);
    }

    /**
     * @ignore
     */
    public function SetHtmlOutputHeaders()
    {
        @\header('Content-Type: text/html; charset=utf-8', true);
        $sContentSecurityPolicy = $this->oModuleSettings->ContentSecurityPolicy;
        if (!empty($sContentSecurityPolicy)) {
            $aArgs = [];
            $aAddDefault = [];
            $this->broadcastEvent(
                'AddToContentSecurityPolicyDefault',
                $aArgs,
                $aAddDefault
            );
            if (!empty($aAddDefault)) {
                $aPieces = explode(';', $sContentSecurityPolicy);
                foreach ($aPieces as $iIndex => $sPiece) {
                    $sPrepared = strtolower(trim($sPiece));
                    if (strpos($sPrepared, 'default-src') === 0) {
                        $aPieces[$iIndex] = implode(' ', array_merge([$sPiece], $aAddDefault));
                    }
                }
                $sContentSecurityPolicy = implode(';', $aPieces);
            }
            @\header('Content-Security-Policy: ' . $sContentSecurityPolicy, true);
        }
    }

    /**
     * @ignore
     */
    public function EntryDefault()
    {
        $sResult = '';
        $bCheckMobileLayout = false;

        $oIntegrator = \Aurora\System\Managers\Integrator::getInstance();

        $oSettings = &\Aurora\System\Api::GetSettings();
        if ($oSettings && \strlen($oSettings->XFrameOptions) > 0) {
            @\header('X-Frame-Options: ' . $oSettings->XFrameOptions);
        }

        if (($_SERVER['REQUEST_METHOD'] ?? '') === 'GET'
            && ($_SERVER['QUERY_STRING'] ?? '') === ''
            && $this->isMobileWebclientAvailable()
        ) {
            // The layout at the install URL can vary with the browser's saved preference.
            \header('Cache-Control: private, no-store');
            $bMobile = $oIntegrator->getMobilePreference();
            if ($bMobile === true) {
                $oMobileDecorator = \Aurora\System\Api::GetModuleDecorator('CoreMobileWebclient');
                $renderMobileVersion = [$oMobileDecorator, 'RenderMobileVersion'];
                $sMobileHtml = \is_callable($renderMobileVersion) ? $renderMobileVersion() : null;
                if (\is_string($sMobileHtml) && $sMobileHtml !== '') {
                    return $sMobileHtml;
                }
            }
            $bCheckMobileLayout = $bMobile === null;
        }

        $sVueHtml = $this->RenderVueDesktop($bCheckMobileLayout
            ? ['CoreWebclient' => ['CheckMobileLayout' => true]]
            : []);
        if ($sVueHtml !== null) {
            return $sVueHtml;
        }

        self::Decorator()->SetHtmlOutputHeaders();

        $sUserAgent = isset($_SERVER['HTTP_USER_AGENT']) ? $_SERVER['HTTP_USER_AGENT'] : '';
        if (!\strpos(\strtolower($sUserAgent), 'firefox')) {
            @\header('Last-Modified: ' . \gmdate('D, d M Y H:i:s') . ' GMT');
        }

        if ($oSettings) {
            if (($oSettings->CacheCtrl && isset($_COOKIE['aft-cache-ctrl']))) {
                \Aurora\System\Api::setCookie(
                    'aft-cache-ctrl',
                    '',
                    \strtotime('-1 hour')
                );
                \MailSo\Base\Http::SingletonInstance()->StatusHeader(304);
                exit();
            }
        }

        $sResult = \file_get_contents($this->GetPath() . '/templates/Index.html');
        if (\is_string($sResult)) {
            $sResult = strtr($sResult, array(
                '{{IntegratorDir}}' => $oIntegrator->isRtl() ? 'rtl' : 'ltr',
                '{{IntegratorLinks}}' => $oIntegrator->buildHeadersLink(),
                '{{IntegratorBody}}' => $oIntegrator->buildBody(['check_mobile_layout' => $bCheckMobileLayout])
            ));
        }


        return $sResult;
    }

    private function isMobileWebclientAvailable(): bool
    {
        return $this->oModuleSettings->AllowMobile
            && \Aurora\System\Api::GetModuleManager()->IsAllowedModule('CoreMobileWebclient')
            && \is_file(\AU_APP_ROOT_PATH . 'static/vue-mobile/index.html');
    }

    /**
     * Sets or resets the desktop client preference for the current user or a
     * user the administrator has access to.
     */
    public function UpdateDesktopClientPreference(string $Client, ?int $UserId = null): bool
    {
        Api::checkUserRoleIsAtLeast(\Aurora\System\Enums\UserRole::NormalUser);
        $UserId = $UserId ?? (int) Api::getAuthenticatedUserId();
        $oUser = Api::getUserById($UserId);
        Api::checkUserAccess($oUser);

        $this->setDesktopClientPreference($oUser, $Client);
        return (bool) Core::Decorator()->UpdateUserObject($oUser);
    }

    private function setDesktopClientPreference(\Aurora\Modules\Core\Models\User $oUser, mixed $sClient): void
    {
        $this->validateDesktopClient($sClient, ['legacy', 'vue', 'inherit']);
        $sProperty = self::GetName() . '::DesktopClient';
        if ($sClient === 'inherit') {
            $oUser->unsetExtendedProp($sProperty);
        } else {
            $oUser->setExtendedProp($sProperty, $sClient);
        }
    }

    /** Sets the desktop client used by anonymous visitors and users without a preference. */
    public function UpdateDesktopClientDefault(string $Client): bool
    {
        Api::checkUserRoleIsAtLeast(\Aurora\System\Enums\UserRole::SuperAdmin);
        $this->validateDesktopClient($Client, ['legacy', 'vue']);
        $this->setConfig('DesktopClient', $Client);
        return (bool) $this->saveModuleConfig();
    }

    private function validateDesktopClient(mixed $sClient, array $aAllowed): void
    {
        if (!\in_array($sClient, $aAllowed, true)) {
            throw new \Aurora\System\Exceptions\ApiException(\Aurora\System\Notifications::InvalidInputParameter);
        }
    }

    private function getDesktopClientPreference(?\Aurora\Modules\Core\Models\User $oUser): string
    {
        $sClient = $oUser?->getExtendedProp(self::GetName() . '::DesktopClient');
        return $sClient === 'legacy' || $sClient === 'vue' ? $sClient : 'inherit';
    }

    private function getDesktopClient(?\Aurora\Modules\Core\Models\User $oUser): string
    {
        $sClient = $this->getDesktopClientPreference($oUser);
        return $sClient !== 'inherit' ? $sClient : ($this->oModuleSettings->DesktopClient === 'vue' ? 'vue' : 'legacy');
    }

    /** @ignore */
    public function RenderVueDesktop(array $aEntryData = []): ?string
    {
        $sAssetsPath = 'static/vue-desktop/';
        $sIndex = \AU_APP_ROOT_PATH . $sAssetsPath . 'index.html';
        if (!\is_file($sIndex)) {
            return null;
        }

        \header('Cache-Control: private, no-store', true);
        if (($_GET['desktop-client'] ?? null) === 'legacy'
            || $this->getDesktopClient(Api::getAuthenticatedUser()) !== 'vue'
        ) {
            return null;
        }

        $sHtml = @\file_get_contents($sIndex);
        if ($sHtml === false || $sHtml === '') {
            return null;
        }
        self::Decorator()->SetHtmlOutputHeaders();
        $sInstallPath = \htmlspecialchars(Api::getCookiePath(), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
        $sHtml = \str_replace(
            [' src="./', ' href="./'],
            [' src="' . $sInstallPath . $sAssetsPath, ' href="' . $sInstallPath . $sAssetsPath],
            $sHtml
        );
        [, $sTheme] = \Aurora\System\Managers\Integrator::getInstance()->getThemeAndLanguage();
        $sHtml = \str_replace(
            '<html ',
            '<html data-theme="' . \htmlspecialchars($sTheme, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') . '" ',
            $sHtml
        );
        $sHead = '<meta name="aurora-install-path" content="' . $sInstallPath . '">';
        $sHead .= '<link id="aurora-theme-stylesheet" rel="stylesheet" href="'
            . $sInstallPath . 'static/styles/themes/' . \rawurlencode($sTheme) . '/styles.css">';
        if ($aEntryData !== []) {
            $sEntryData = \json_encode($aEntryData, JSON_HEX_TAG | JSON_INVALID_UTF8_SUBSTITUTE | JSON_THROW_ON_ERROR);
            $sHead .= '<script type="application/json" id="aurora-entry-data">' . $sEntryData . '</script>';
        }
        $iHeadEnd = \strpos($sHtml, '</head>');
        if ($iHeadEnd === false) {
            return null;
        }

        // Keep the theme after the application CSS and expose both before Vite's JavaScript.
        $sModuleAssets = '';
        $sTemplateHead = \preg_replace_callback(
            '~^[ \t]*(?:<script type="module"[^>]*></script>|<link rel="modulepreload"[^>]*>)\R?~m',
            static function (array $aMatch) use (&$sModuleAssets): string {
                $sModuleAssets .= $aMatch[0];
                return '';
            },
            \substr($sHtml, 0, $iHeadEnd)
        );
        return $sTemplateHead . $sHead . "\n" . $sModuleAssets . \substr($sHtml, $iHeadEnd);
    }

    /**
     * @ignore
     */
    public function EntryCompatibility()
    {
        $mResult = '';
        if (basename(\MailSo\Base\Http::SingletonInstance()->GetFullUrl()) !== 'adminpanel') { //TODO
            \header("Location: ./");
        }

        $aCompatibilities = Core::Decorator()->GetCompatibilities();
        $sContent = '';
        $bResult = true;
        foreach ($aCompatibilities as $sModule => $aItems) {
            $sContent .= "<div class=\"row\">
					<h2>Module: " . $sModule . "</h2>
				</div><br />";
            foreach ($aItems as $aItem) {
                $sValue = '';
                if ($aItem['Result']) {
                    $sValue = $this->getSuccessHtmlValue($aItem['Value']);
                } else {
                    if (is_array($aItem['Value']) && count($aItem['Value']) > 0) {
                        $sValue = $this->getErrorHtmlValue($aItem['Value'][0], isset($aItem['Value'][1]) ? $aItem['Value'][1] : '');
                    }
                }
                $sContent .= "<div class=\"row\">
					<span class=\"field_label\"><b>" . $aItem['Name'] . ":</b> </span>
					<span class=\"field_value_limit\">" . $sValue . "</span>
				</div>";
                $bResult &= $aItem['Result'];
            }
        }
        $sContent .= "<br />";

        $sPath = $this->GetPath() . '/templates/Compatibility.html';
        if (\file_exists($sPath)) {
            $sResult = \file_get_contents($sPath);
            if (\is_string($sResult)) {
                $sResult = strtr($sResult, array(
                    '{{Compatibilities}}' => $sContent,
                    '{{Result}}' => $bResult ?
                    'The current server environment meets all the requirements. Click Next to proceed.' :
                    'Please make sure that all the requirements are met and click Retry.',

                    '{{NextButtonHref}}' => ($bResult) ? './' : './?install',
                    '{{ResultClassSuffix}}' => ($bResult) ? '_ok' : '_error',
                    '{{NextButtonName}}' => ($bResult) ? 'next_btn' : 'retry_btn',
                    '{{NextButtonValue}}' => ($bResult) ? 'Next' : 'Retry'

                ));

                $mResult = $sResult;
            }
        }

        return $mResult;
    }

    /**
     * @ignore
     */
    public function EntrySso()
    {
        try {
            $sHash = $this->oHttp->GetRequest('hash');
            if (!empty($sHash)) {
                $sData = Api::Cacher()->get('SSO:' . $sHash, true);
                $aData = Api::DecodeKeyValues($sData);

                if (isset($aData['Password'], $aData['Email'])) {
                    $sLanguage = $this->oHttp->GetRequest('lang');
                    $oResult = Core::Decorator()->Login($aData['Email'], $aData['Password'], $sLanguage);
                    return \Aurora\System\Managers\Response::GetJsonFromObject('Json', ['Result' => $oResult]);
                }
            } else {
                Core::Decorator()->Logout();
            }
        } catch (\Exception $oExc) {
            Api::LogException($oExc);
        }
    }

    /**
     * @ignore
     */
    public function EntryPostlogin()
    {
        if (Core::getInstance()->getConfig('AllowPostLogin')) {
            $sEmail = trim((string) $this->oHttp->GetRequest('Email', ''));
            $sLogin = (string) $this->oHttp->GetRequest('Login', '');
            $sPassword = (string) $this->oHttp->GetRequest('Password', '');

            if ($sLogin === '') {
                $sLogin = $sEmail;
            }

            $result = Core::Decorator()->Login($sLogin, $sPassword);

            $redirectUrl = Core::getInstance()->getConfig('PostLoginErrorRedirectUrl');
            if (isset($result['AuthToken']) || $redirectUrl === '') {
                return \Aurora\System\Managers\Response::GetJsonFromObject('Json', ['Result' => $result]);
            } else {
                Api::Location($redirectUrl);
            }
        }
    }

    protected function getSuccessHtmlValue($sValue)
    {
        return '<span class="state_ok">' . $sValue . '</span>';
    }

    protected function getErrorHtmlValue($sError, $sErrorHelp = '')
    {
        $sResult = '<span class="state_error">' . $sError . '</span>';
        if (!empty($sErrorHelp)) {
            $sResult .= '<span class="field_description">' . $sErrorHelp . '</span>';
        }
        return $sResult;
    }

    protected function getWarningHtmlValue($sVarning, $sVarningHelp = '')
    {
        $sResult = '<span class="state_warning"><img src="./images/alarm.png"> Not detected. <br />' . $sVarning . '</span>';
        if (!empty($sVarningHelp)) {
            $sResult .= '<span class="field_description">' . $sVarningHelp . '</span>';
        }
        return $sResult;
    }

    /**
     * This subscription handles AuthToken cookie.
     */
    public function onAfterRunEntry(&$aArgs, &$mResult)
    {
        $sXClientHeader = $this->oHttp->GetHeader('X-Client');
        // Set cookie in browser only
        $bWebClient = strtolower($sXClientHeader) === 'webclient';

        if (($aArgs['EntryName'] === 'api' && $bWebClient) || in_array($aArgs['EntryName'], ['sso', 'postlogin'])) {
            $sAuthTokenKey = Application::AUTH_TOKEN_KEY;

            $oResult = @json_decode($mResult, true);

            if ($oResult) {
                if (isset($oResult['ErrorCode']) && in_array($oResult['ErrorCode'], [\Aurora\System\Notifications::AuthError, \Aurora\System\Notifications::InvalidToken])) {
                    Api::unsetAuthTokenCookie();
                } elseif (isset($oResult['Result']) && isset($oResult['Result'][$sAuthTokenKey])) {
                    // Moving AuthToken to cookies
                    Api::setAuthTokenCookie($oResult['Result'][$sAuthTokenKey]);
                    $bChangeAuthToken = false;
                    $bRedirect = false;
                    if ($aArgs['EntryName'] === 'api') {
                        $bChangeAuthToken = true;
                    } elseif (in_array($aArgs['EntryName'], ['sso', 'postlogin'])) {
                        $bChangeAuthToken = true;
                        $bRedirect = true;
                    }
                    if ($bChangeAuthToken) {
                        $oResult['Result'][$sAuthTokenKey] = true;
                        $mResult = \Aurora\System\Managers\Response::GetJsonFromObject('Json', $oResult);
                    }
                    if ($bRedirect) {
                        Api::Location(Api::getCookiePath());
                    }
                } elseif (isset($aArgs['Module']) && $aArgs['Module'] === 'Core' && $aArgs['Method'] === 'Logout' && $oResult['Result'] === true) {
                    Api::unsetAuthTokenCookie();
                }
            }
        }
    }
}
