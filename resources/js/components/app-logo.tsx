import AppLogoIcon from './app-logo-icon';

export default function AppLogo() {
    return (
        <>
            <div className="flex items-center justify-center group-data-[collapsible=icon]:justify-center">
                <AppLogoIcon className="size-8 fill-current text-black dark:text-white flex-shrink-0" />
            </div>
            <div className="ml-2 grid flex-1 text-left group-data-[collapsible=icon]:hidden">
                <span className="truncate leading-tight font-bold text-xl">
                    Boviflow
                </span>
            </div>
        </>
    );
}
